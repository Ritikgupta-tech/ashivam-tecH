# Backup & Disaster Recovery Plan

**Production Infrastructure:**
- Application & Frontend Static Hosting: Hostinger Node.js Worker (`deploys/hostinger-stage`, `https://ashivam.com`)
- Database: MongoDB Atlas (`MONGODB_URI` external managed cluster)
- Persistent Uploads (`STORAGE_PROVIDER=local`): `deploys/shared/uploads` (configured via `UPLOAD_ROOT`) or S3 (`STORAGE_PROVIDER=s3`)

---

## 1. Automated Application Release Backups

Every automated release via [deploy-hostinger.yml](file:///.github/workflows/deploy-hostinger.yml) performs:
1. Pre-swap tar archive of the active `deploys/hostinger-stage` into `deploys/backups/pre-<git-sha>.tar.gz` (latest 3 retained).
2. Preservation of active `.env` and `backend/.env` files outside the stage directory prior to release swap.
3. Symlinking/mounting of persistent `deploys/shared/uploads` outside ephemeral release directories so resumes, employee documents, HR compliance PDFs, and media uploads are never overwritten during deployments.

---

## 2. Database Backup & Restore (MongoDB Atlas)

- MongoDB Atlas provides automated cluster snapshots / point-in-time recovery according to cluster tier policy.
- Before any manual schema index or data migration, create an isolated manual backup using `mongodump --uri="$MONGODB_URI" --archive=backup-$(date +%F).gz --gzip` (never run seed or test scripts against `ashivam_technologies`).
- Restore drill verification should target an isolated staging database (`*_staging`), never production `ashivam_technologies`.

---

## 3. Uploaded Files Backup (`STORAGE_PROVIDER=local`)

Because Hostinger Node.js Worker currently operates with `STORAGE_PROVIDER=local`:
1. Configure `UPLOAD_ROOT=/home/<hostinger-user>/deploys/shared/uploads` in both Hostinger Node.js environment variables and private Cron `.env`.
2. Periodically archive `deploys/shared/uploads` off-box (`tar -czf uploads-backup-$(date +%F).tar.gz deploys/shared/uploads`) or enable S3/R2 object storage (`STORAGE_PROVIDER=s3`) with versioning if multi-node scaling is adopted.

---

## 4. Disaster Recovery Scenarios

| Failure Scenario | Recovery Procedure | Target RTO |
| :--- | :--- | :--- |
| Bad code deploy / broken frontend bundle | Run `workflow_dispatch` on [deploy-hostinger.yml](file:///.github/workflows/deploy-hostinger.yml) with `rollback_backup=pre-<sha>.tar.gz` (or extract latest `deploys/backups/pre-*.tar.gz` over `deploys/hostinger-stage` and restart Worker). | < 5 min |
| Worker crash / unresponsive port 3000 | Trigger Hostinger Developer API `/nodejs/server/restart` or restart via Hostinger hPanel. | < 2 min |
| Missing/stale environment variable | Restore `.env` from private backup (`chmod 600`), restart Worker & Cron environment. | < 5 min |
| Accidental database corruption | Restore latest MongoDB Atlas snapshot into recovery cluster / verify connection string & restart Worker. | 15–30 min |
