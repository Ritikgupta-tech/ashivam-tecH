# Production Rollback Procedure

Follow these procedures if a post-deployment smoke test fails or regressions appear in production.

---

## 1. Hostinger Frontend Rollback (`public_html`)

1. Do **not** edit minified hashed assets manually on the live server.
2. In Hostinger **hPanel -> File Manager** (or SFTP):
   - Rename/move failed `public_html/` contents aside (or keep only essential host verification files).
   - Restore the verified pre-deployment backup archive (`backup-public_html-YYYYMMDD.zip` or `~/backups/public_html_prev/`) into `public_html/`.
   - Confirm `public_html/.htaccess` and `public_html/index.html` are restored cleanly (`Cache-Control: no-cache` on HTML forces clients onto prior asset hashes).
3. Verify `https://<your-domain>/` and direct route refreshes (`/solutions`, `/careers`, `/admin/login`).

---

## 2. Render Backend Rollback

1. Open **Render Dashboard -> `ashivam-backend` -> Events / Deploys**.
2. Locate the previous healthy deployment marked **Live**.
3. Click **Rollback to this deploy** (restores prior container image, code commit, and start state cleanly in ~1-2 minutes).
4. If environment variable edits caused startup failure:
   - Revert only the invalid key in **Environment** (keep `JWT_SECRET` and `JWT_REFRESH_SECRET` intact unless rotated intentionally, as changing secrets invalidates active tokens).
   - Check live logs and verify `GET https://ashivam-tech.onrender.com/api/v1/health` returns `200 OK` with `"database": "connected"`.

---

## 3. MongoDB Safety Guardrails During Rollback

- **Never run `dropDatabase`, collection drops, or seed scripts during rollback.**
- Schema changes in the current release are backward-compatible. Do not delete production records created after deployment unless a dedicated approved recovery script is reviewed first.

---

## 4. DNS & SSL Rollback

- If custom domain DNS cutover fails: restore prior DNS `A` / `CNAME` records at Hostinger DNS Zone Editor, **preserving all existing `MX`, `SPF`, `DKIM`, and `DMARC` TXT records** untouched.

---

## 5. Git Repository Rollback (Local / Approved Release)

1. Review current repository state with `git status` and `git diff --cached`.
2. After commits are created cleanly, use non-destructive `git revert <commit>` rather than force-pushing (`git push --force`) on shared branches (`main`).
