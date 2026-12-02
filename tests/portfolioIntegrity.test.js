import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS, COMPANY, STATS } from '../src/data/content.js';
import { isLegitimatePublishedJob } from '../src/utils/careerPublishing.js';

const PRIVATE_REPO_PATTERNS = [
  'Aurelius-Co.-Legal-Technology-Platform',
  'AshivamTechnologies/e-news',
  'AshivamTechnologies/welfare-hospital',
  'AshivamTechnologies/restORENT',
  'AshivamTechnologies/Ashi-Hack-2027',
  'ashivam-hr-management',
  'ashivam-internship-management',
  'internal-company-management-system',
];

test('All showcase PROJECTS reference existing local WebP screenshot assets under public/', () => {
  assert.ok(PROJECTS.length >= 5, 'Showcase must feature at least 5 verified projects');

  for (const project of PROJECTS) {
    assert.ok(project.previewImage?.endsWith('.webp'), `${project.name} previewImage must be WebP`);
    assert.ok(project.previewAlt && project.previewAlt.length > 15, `${project.name} must define descriptive previewAlt`);

    const assetPaths = [project.previewImage, project.workflowImage, project.mobileImage].filter(Boolean);
    for (const relPath of assetPaths) {
      const diskPath = path.resolve(process.cwd(), 'public', relPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing image asset on disk for ${project.name}: ${diskPath}`);
      const stat = fs.statSync(diskPath);
      assert.ok(stat.size > 5000, `Asset looks unexpectedly small/corrupt: ${relPath}`);
    }
  }
});

test('Portfolio and content NEVER expose private GitHub repositories or unauthorized emails', () => {
  const contentRaw = fs.readFileSync(path.resolve(process.cwd(), 'src/data/content.js'), 'utf8');
  for (const privPattern of PRIVATE_REPO_PATTERNS) {
    assert.ok(
      !contentRaw.includes(privPattern),
      `Private repository path must never appear in public content: ${privPattern}`
    );
  }
  assert.equal(COMPANY.email, 'ashivamtechnologies@gmail.com');
  assert.ok(STATS.every((stat) => stat.display !== 'Growing' && stat.display !== 'Always'));
});

test('Career publishing filter rejects keyboard-smash test copy while preserving legitimate vacancies', () => {
  assert.equal(
    isLegitimatePublishedJob({
      isActive: true,
      title: 'UI/UX Developer',
      description: 'dvdsmv,dv jmfdkv,dxcvjakmlf',
      skills: ['fvkdl,vsekb,fb,v skofb'],
    }),
    false
  );

  assert.equal(
    isLegitimatePublishedJob({
      isActive: true,
      title: 'Senior Full-Stack Engineer',
      description: 'Architect scalable React and Node.js services with PostgreSQL.',
      skills: ['React', 'Node.js', 'TypeScript'],
    }),
    true
  );
});
