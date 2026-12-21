import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { upload } from '../upload';
import type { Settings } from '../../../types/index.js';
import type { UploadOptions } from '../../base.js';

vi.mock('../../../console/logger.js');
vi.mock('../../../console/logging.js', () => ({
  exitSync: vi.fn(() => {
    throw new Error('Process exit called');
  }),
  logErrorAndExit: vi.fn(),
}));
vi.mock('../../../fs/findFilepath.js', () => ({
  readFile: vi.fn((filePath: string) => {
    const files = (vi as unknown).__mockFiles;
    return files?.[filePath] ?? '';
  }),
  getRelative: vi.fn((filePath: string) => filePath),
  readBinaryFileBase64: vi.fn((filePath: string) => {
    const files = (vi as unknown).__mockBinaryFiles;
    return files?.[filePath] ?? '';
  }),
}));
vi.mock('../../../workflows/upload.js', () => ({
  runUploadFilesWorkflow: vi.fn(async () => ({
    branchData: { currentBranch: { id: 'branch-id' } },
    uploadedFiles: [],
  })),
}));
vi.mock('../../../workflows/publish.js', () => ({
  runPublishWorkflow: vi.fn(),
}));
vi.mock('../../../formats/files/fileMapping.js', () => ({
  createFileMapping: vi.fn(() => ({})),
}));
vi.mock('../../../utils/hash.js', () => ({
  hashStringSync: vi.fn((s: string) => `hash_${s.slice(0, 16)}`),
  hashVersionId: vi.fn(
    (s: string, requiresReview: boolean) =>
      `hash_${requiresReview ? 'rr_' : ''}${s.slice(0, 16)}`
  ),
}));
vi.mock('../utils/validation.js', () => ({
  hasValidCredentials: vi.fn(() => true),
  hasValidServiceLocales: vi.fn(() => true),
}));

const mockFs = vi.hoisted(() => ({
  existsSync: vi.fn(() => false),
  statSync: vi.fn(() => ({ isFile: () => true })),
  readFileSync: vi.fn(() => ''),
}));

vi.mock('node:fs', () => ({
  default: mockFs,
  existsSync: mockFs.existsSync,
  statSync: mockFs.statSync,
  readFileSync: mockFs.readFileSync,
}));
vi.mock('../../../fs/determineFramework/index.js', () => ({
  determineLibraryForCLI: vi.fn(() => ({
    library: 'base',
    additionalModules: [],
    directlyDeclaresVue: false,
  })),
}));

import { readFile } from '../../../fs/findFilepath.js';
import { runUploadFilesWorkflow } from '../../../workflows/upload.js';
import { runPublishWorkflow } from '../../../workflows/publish.js';
import { hasValidCredentials } from '../utils/validation.js';

function setMockFiles(files: Record<string, string>) {
  (vi as unknown).__mockFiles = files;
  vi.mocked(readFile).mockImplementation((filePath: string) => {
    return files[filePath] ?? '';
  });
}

function makeSettings(
  overrides: Partial<Settings & UploadOptions> = {}
): Settings & UploadOptions {
  return {
    defaultLocale: 'en',
    locales: ['es'],
    projectId: 'test-project',
    apiKey: 'test-key',
    files: {
      resolvedPaths: {},
      placeholderPaths: {},
      transformPaths: {},
      transformFormats: {},
      publishPaths: new Set<string>(),
      unpublishPaths: new Set<string>(),
      requiresReviewPaths: new Set<string>(),
      parsingFlags: {},
      gtJson: {
        parsingFlags: {},
      },
    },
    ...overrides,
  } as Settings & UploadOptions;
}

describe('upload dry run', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not send files during a dry run', async () => {
    setMockFiles({
      'messages.json': JSON.stringify({ title: 'Hello' }),
    });

    await upload(
      makeSettings({
        dryRun: true,
        options: {},
        files: {
          resolvedPaths: { json: ['messages.json'] },
          placeholderPaths: {},
          transformPaths: {},
          transformFormats: {},
          publishPaths: new Set<string>(),
          unpublishPaths: new Set<string>(),
          requiresReviewPaths: new Set<string>(),
          parsingFlags: {},
          gtJson: { parsingFlags: {} },
        },
      })
    );

    expect(runUploadFilesWorkflow).not.toHaveBeenCalled();
    expect(runPublishWorkflow).not.toHaveBeenCalled();
    expect(hasValidCredentials).not.toHaveBeenCalled();
  });
});
