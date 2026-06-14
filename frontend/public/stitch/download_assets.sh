#!/bin/bash
set -e

STITCH_DIR="/home/balwan/Myprojects/Webprojects/veloce-auto-spa/frontend/public/stitch"
mkdir -p "$STITCH_DIR/code"
mkdir -p "$STITCH_DIR/screenshots"

echo "Downloading Booking Step 1: Service Selection..."
curl -L -s "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzUyZDFhYmQzOGFmNDRlODNhODFmMGMzYTNhZDM4MThhEgsSBxDjm9j73h4YAZIBJAoKcHJvamVjdF9pZBIWQhQxMTI5OTcxNjgzMzA2MDI4ODgxMw&filename=&opi=96797242" -o "$STITCH_DIR/code/step-1-services.html"
curl -L -s "https://lh3.googleusercontent.com/aida/ADBb0ug6ZGbRW15WmSkzr4vXA0KJT7LZmytYWdMZbZmdQ-mYP6ZRaNidOdCz-hOn8Tjlm1F4WKPr25F_nLGpFCDoGtDMP-JhIOQhLwDgAQcAbUqD6pSghcOAnjIjmbmMg4tSGXore2VRt4pCmCexzuIxI0rRw7hpEB5FY5NhGtgl8tCDdAbmKOXPbA9iAxEXIhF-oYEhZS1XBwFiVcG-G0O3k1Gv3MQuaypfxd1jdPjh2UyNlZAnWZ2E7aHTTVQe" -o "$STITCH_DIR/screenshots/step-1-services.png"

echo "Downloading Booking Step 2: Vehicle Selection..."
curl -L -s "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzY2OTg2MDk5MzhlNTQ0ZWE5ZTE0MmExZTUwZjJkYTdmEgsSBxDjm9j73h4YAZIBJAoKcHJvamVjdF9pZBIWQhQxMTI5OTcxNjgzMzA2MDI4ODgxMw&filename=&opi=96797242" -o "$STITCH_DIR/code/step-2-vehicles.html"
curl -L -s "https://lh3.googleusercontent.com/aida/ADBb0uhNHEdn6ipBpL4FxRpe2BIptTtTNvR95fLayqU-No0EwN1aEvLU1AGJP4-bdAfIyPgrUymAltraDaNYzZmTIjSPAKYfV1Fu9nlFQ-XQojgxGEEIWYPQsz0xSCuItd5zl2KbGry_kNx9DVbGFH-7KLl32F9cCKSJdspXWNwJgkDVcAerw_yYHvZ_xjxD7rP2EO0H8IlRUW-RePfQLP1UWFLt0ASP4kiz82M9H3hz__19mcWNlQQ3mRYs9eQ" -o "$STITCH_DIR/screenshots/step-2-vehicles.png"

echo "Downloading Booking Step 3: Date & Time Selection..."
curl -L -s "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2NiZTRhNjVlOTA4MzQwYTk4YWFiYTg4ZDkxYTU1YzU4EgsSBxDjm9j73h4YAZIBJAoKcHJvamVjdF9pZBIWQhQxMTI5OTcxNjgzMzA2MDI4ODgxMw&filename=&opi=96797242" -o "$STITCH_DIR/code/step-3-datetime.html"
curl -L -s "https://lh3.googleusercontent.com/aida/ADBb0ui9PW65S0hF-VH94-_wELau_siyJw92DhT4QFaHCT7qzTNDZxV8b4ybstM_6XKExc-FNcfBsbbhnbStGXMOy7qmfLLXPGvez73paMUiU_9bGt_mSJG1FixDFiWB7X5GkKQP5B3OKKEZvUysgSu1yizjdLlviLYe3ufSG3rJmPWcnNWjWHNZItCReuI5FwMlpOlytXEnRfzvXi9mU8DQMJWBJfEgMhScwLJ4ABa-_f3BXC4GOc-A87eNHuI" -o "$STITCH_DIR/screenshots/step-3-datetime.png"

echo "Downloading Booking Step 4: Checkout..."
curl -L -s "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzQwZDJkZThhZWY5MzRjYWVhMzdmMTQ0ZmQwZDg4MTRjEgsSBxDjm9j73h4YAZIBJAoKcHJvamVjdF9pZBIWQhQxMTI5OTcxNjgzMzA2MDI4ODgxMw&filename=&opi=96797242" -o "$STITCH_DIR/code/step-4-checkout.html"
curl -L -s "https://lh3.googleusercontent.com/aida/ADBb0uj9cOOXsaCRN8F54fTwwnbDChsDCBVRLCmTFb3Z8jorIZr6iyZDBAE3AR1FH23yByY04X0Scves1P5rmuvblOWq-4KG_WPuYiDhnx-saAu-l1aMP7zG_-kw8x4rkxo0bVkH0haphsHAaFCPU0X-yYWziyfeaqptMxA8J2F8koEfB5t-0hjzVf8-2xbQg7jn_0kfmiHpgYuXGAVvg0KBbxGWv5-EoMhhAhDoyJ13fOMgp3yjMjHotB9MhOw" -o "$STITCH_DIR/screenshots/step-4-checkout.png"

echo "Downloading Admin Dashboard Overview..."
curl -L -s "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2UzODc0ODZhNzAyODQwNjNhODFiMjU5ZTdkYmJmZWQwEgsSBxDjm9j73h4YAZIBJAoKcHJvamVjdF9pZBIWQhQxMTI5OTcxNjgzMzA2MDI4ODgxMw&filename=&opi=96797242" -o "$STITCH_DIR/code/admin-dashboard.html"
curl -L -s "https://lh3.googleusercontent.com/aida/ADBb0ugYiEKeHuLoVPgSWm6UUJ1X8EPa1mnwqi51KsFOKo5qRywM4FKAUd-BjtZD-8izfhFP3Xt17D4ToOg0Ii7QmnJQ4G7CXGi3tRiYgn_d7LyUuG8MNTSVQdIZXl4els6sXGIHcXGlRKtHDETl8-1oADutGsUwmA0_yd75ReU06adAD1mJf_TE21j3DpaBzUP-nbTxhvvUDj6Kbo2l913K7-AmW2DWa3vWmOsQqKbakWYHodCRzbMg6RWKQzWu" -o "$STITCH_DIR/screenshots/admin-dashboard.png"

echo "Downloading Auto Spa Booking Flow Mobile..."
curl -L -s "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2ZhNTU1NmY5YmZhYzQyMDhiNmFiNjc0MTJlMDhmNDkyEgsSBxDjm9j73h4YAZIBJAoKcHJvamVjdF9pZBIWQhQxMTI5OTcxNjgzMzA2MDI4ODgxMw&filename=&opi=96797242" -o "$STITCH_DIR/code/mobile-flow.html"
curl -L -s "https://lh3.googleusercontent.com/aida/ADBb0ugGQ4Tm9d4Ml165dpylneb3U56qrdCnBy7D0ZjuZW1frSMqoqjWaRQtjdYR-NN-mVkkQZS-aNHzb_wMtKLdXL0Gko61TkL_vCCikj_WgVsdlIMM8kCpN2FDTDUzuZvVrEmAOE6Mb5JG4U6nN1BqsNxQQ8JG0p4YIwllmRiOyur0DQJgqezryyjYhXdFKNM0x1DMeStQcg-8SitdBuo3NqcI6fh14zGzGd_tGozbuXAU7ab6OpD_eKrSUm0" -o "$STITCH_DIR/screenshots/mobile-flow.png"

echo "All Stitch assets successfully downloaded!"
