import type { Tool } from '../lib/types';
import { mountTool } from './tool';

/** Load the tool named by the page's data-tool attribute and start it. */
export async function start(modules: Record<string, () => Promise<unknown>>) {
  const root = document.getElementById('tool') as HTMLElement;
  const { default: tool } = await modules[`../tools/${root.dataset.tool}.ts`]() as { default: Tool };
  mountTool(root, tool);
}
