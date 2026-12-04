#!/usr/bin/env python3
"""Cloudflare R2 에 사진 올리기.

prepare_photo.py, new_work.py 가 사진을 변환하면서 자동으로 부릅니다.
따로 실행하면 r2/ 폴더의 사진 중 아직 없는 것만 올립니다.

사용법:
  python tools/r2.py                 r2/ 아래 전부 (이미 같은 파일이 있으면 건너뜀)
  python tools/r2.py r2/gallery/x.webp r2/works/my-work
  python tools/r2.py --check         설정과 연결 확인
  python tools/r2.py --dry-run       올릴 목록만 보기

설정 (저장소 맨 위 .r2.env 파일 또는 환경 변수, .r2.env 는 git 에 올라가지 않습니다):
  R2_ACCOUNT_ID=Cloudflare 계정 ID
  R2_ACCESS_KEY_ID=R2 API 토큰의 Access Key ID
  R2_SECRET_ACCESS_KEY=R2 API 토큰의 Secret Access Key
  R2_BUCKET=버킷 이름
  (R2_ENDPOINT=  EU 버킷 등 다른 주소를 쓸 때만)
필요한 것: boto3 (pip install boto3)
"""
import argparse
import hashlib
import mimetypes
import os
import sys
from pathlib import Path

from page import IMAGES, ROOT, STAGING, cdn_base

ENV_FILE = ROOT / ".r2.env"
KEYS = ("R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET")
# 사진 이름이 같으면 같은 사진으로 보고 30일 동안 브라우저·CDN 캐시에 둔다
CACHE_CONTROL = "public, max-age=2592000"
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/avif", ".avif")


def settings():
    vals = {}
    if ENV_FILE.is_file():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                vals[k.strip()] = v.strip().strip("'\"")
    for k in (*KEYS, "R2_ACCOUNT_ID", "R2_ENDPOINT"):
        if os.environ.get(k):
            vals[k] = os.environ[k]
    return vals


def missing_settings(vals):
    need = list(KEYS) + ([] if vals.get("R2_ENDPOINT") else ["R2_ACCOUNT_ID"])
    return [k for k in need if not vals.get(k)]


def client(vals):
    import boto3
    from botocore.config import Config

    retries = {"max_attempts": 5, "mode": "standard"}
    try:  # 최신 boto3 의 기본 체크섬 헤더를 꼭 필요할 때만 보내도록 (R2 호환)
        cfg = Config(retries=retries, request_checksum_calculation="when_required",
                     response_checksum_validation="when_required")
    except TypeError:
        cfg = Config(retries=retries)
    endpoint = vals.get("R2_ENDPOINT") or f"https://{vals['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com"
    return boto3.client("s3", endpoint_url=endpoint, region_name="auto", config=cfg,
                        aws_access_key_id=vals["R2_ACCESS_KEY_ID"],
                        aws_secret_access_key=vals["R2_SECRET_ACCESS_KEY"])


def key_for(path):
    """r2/gallery/x.webp, assets/images/gallery/x.webp → gallery/x.webp"""
    path = Path(path).resolve()
    for base in (STAGING, IMAGES):
        try:
            return path.relative_to(base.resolve()).as_posix()
        except ValueError:
            pass
    raise SystemExit(f"r2/ 또는 assets/images/ 안의 파일만 올릴 수 있습니다: {path}")


def expand(paths):
    files = []
    for p in map(Path, paths):
        if p.is_dir():
            files += sorted(f for f in p.rglob("*") if f.is_file() and not f.name.startswith("."))
        elif p.is_file():
            files.append(p)
        else:
            print(f"건너뜀 (없음): {p}")
    return files


def upload(paths, dry_run=False):
    """사진들을 R2 에 올린다. 같은 파일이 이미 있으면 건너뛴다. 모두 성공하면 True."""
    files = expand(paths)
    vals = settings()
    lack = missing_settings(vals)
    if lack:
        print("  R2 설정이 없어 올리지 못했습니다: " + ", ".join(lack))
        print("  .r2.env 를 만든 뒤 python tools/r2.py 로 올리세요 (GUIDE.md 의 'Cloudflare R2')")
        return False
    try:
        from botocore.exceptions import BotoCoreError, ClientError
        s3 = client(vals)
    except ImportError:
        print("  boto3가 필요합니다: pip install boto3  (설치 후 python tools/r2.py)")
        return False

    bucket, ok, sent, same = vals["R2_BUCKET"], True, 0, 0
    for f in files:
        key = key_for(f)
        data = f.read_bytes()
        md5 = hashlib.md5(data).hexdigest()
        try:
            try:
                head = s3.head_object(Bucket=bucket, Key=key)
                if head.get("ETag", "").strip('"') == md5:
                    same += 1
                    continue
                print(f"  바뀜: {key}  (예전 사진이 브라우저에 최대 30일 남을 수 있어, 고친 사진은 새 이름을 권합니다)")
            except ClientError as e:
                if e.response.get("Error", {}).get("Code") not in ("404", "NoSuchKey", "NotFound"):
                    raise
            if dry_run:
                print(f"  올릴 것: {key} ({len(data) // 1024} KB)")
                continue
            s3.put_object(Bucket=bucket, Key=key, Body=data, CacheControl=CACHE_CONTROL,
                          ContentType=mimetypes.guess_type(key)[0] or "application/octet-stream")
            sent += 1
            print(f"  올림: {key} ({len(data) // 1024} KB)")
        except (BotoCoreError, ClientError) as e:
            ok = False
            print(f"  실패: {key} — {e}")
    if not dry_run:
        print(f"  R2: {sent}개 올림, {same}개는 이미 있음" + ("" if ok else " — 실패한 것은 python tools/r2.py 로 다시 올리세요"))
    return ok


def check():
    vals = settings()
    base = cdn_base()
    print(f"공개 주소 (gallery.js CDN_BASE_URL): {base or '없음 — USE_CDN 과 CDN_BASE_URL 을 설정하세요'}")
    print(f"설정 파일: {'.r2.env 있음' if ENV_FILE.is_file() else '.r2.env 없음 (환경 변수 사용)'}")
    lack = missing_settings(vals)
    if lack:
        sys.exit("빠진 설정: " + ", ".join(lack))
    try:
        s3 = client(vals)
        s3.list_objects_v2(Bucket=vals["R2_BUCKET"], MaxKeys=1)
    except ImportError:
        sys.exit("boto3가 필요합니다: pip install boto3")
    except Exception as e:
        sys.exit(f"연결 실패: {e}")
    print(f"연결 확인: 버킷 '{vals['R2_BUCKET']}' 에 접근할 수 있습니다.")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("paths", nargs="*", help="올릴 파일이나 폴더 (기본: r2/)")
    p.add_argument("--check", action="store_true", help="설정과 연결만 확인")
    p.add_argument("--dry-run", action="store_true", help="올리지 않고 목록만 보기")
    a = p.parse_args()
    if a.check:
        return check()
    paths = a.paths or [STAGING]
    if not a.paths and not STAGING.is_dir():
        sys.exit("r2/ 폴더가 없습니다. 먼저 사진을 변환하세요 (tools/prepare_photo.py)")
    if not upload(paths, dry_run=a.dry_run):
        sys.exit(1)


if __name__ == "__main__":
    main()
