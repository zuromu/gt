import { Command } from 'commander';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockSettings = vi.hoisted(() => ({
  stageTranslations: false,
}));
vi.mock('../../config/generateSettings.js', () => ({
  generateSettings: vi.fn(async () => ({
    config: 'gt.config.json',
    files: { resolvedPaths: {} },
    stageTranslations: mockSettings.stageTranslations,
    options: {},
  })),
}));
vi.mock('../../fs/config/updateConfig.js', () => ({
  updateConfig: vi.fn(),
}));
vi.mock('../commands/stage.js', () => ({ handleStage: vi.fn() }));
vi.mock('../../utils/sharedStaticAssets.js', () => ({
  processSharedStaticAssets: vi.fn(),
  mirrorAssetsToLocales: vi.fn(),
}));
vi.mock('../../console/displayTranslateSummary.js', () => ({
  displayTranslateSummary: vi.fn(),
}));
vi.mock('../../console/logging.js', () => ({
  displayHeader: vi.fn(),
  setBannerAnimation: vi.fn(),
  exitSync: vi.fn(),
  logErrorAndExit: vi.fn((message: string) => {
    throw new Error(message);
  }),
}));
vi.mock('../../console/logger.js', () => ({
  logger: {
    endCommand: vi.fn(),
    setConsoleOutput: vi.fn(),
    setQuiet: vi.fn(),
  },
}));

import { updateConfig } from '../../fs/config/updateConfig.js';
import { handleStage } from '../commands/stage.js';
import { BaseCLI } from '../base.js';

async function run(args: string[]) {
  const program = new Command().exitOverride();
  new BaseCLI(program, 'gt-react').init();
  await program.parseAsync(args, { from: 'user' });
}

describe('dry-run side effects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSettings.stageTranslations = false;
  });

  it('does not write stageTranslations to config during a stage dry run', async () => {
    await run(['stage', '--dry-run']);

    expect(updateConfig).not.toHaveBeenCalled();
    expect(handleStage).toHaveBeenCalled();
  });
});
