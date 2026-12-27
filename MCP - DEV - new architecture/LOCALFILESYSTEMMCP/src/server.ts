import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { ProjectManager } from './project-manager.js';
import { SecurityManager } from './security.js';

const s = z.string();
const object = z.record(z.string(), z.unknown());
const pageArgs = { projectPath: s, pageName: s };
const visualArgs = { ...pageArgs, visualName: s };

export function createServer() {
  const security = new SecurityManager();
  const projects = new ProjectManager(security);
  const server = new McpServer({ name: 'localfilesystemmcp', version: '1.0.0' });
  const add = (name: string, description: string, shape: Record<string, z.ZodTypeAny>, run: (a: any) => unknown) => {
    server.registerTool(name, { description, inputSchema: shape }, async (args) => {
      try { return { content: [{ type: 'text', text: JSON.stringify(await run(args), null, 2) }] }; }
      catch (error) { return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    });
  };
  const read = 'Read Power BI report layout metadata from an approved local project.';
  const mutate = 'Modify a Power BI report layout in an approved local project.';
  add('list_projects', read, { directory: s.optional() }, a => projects.listProjects(a.directory));
  add('open_project', read, { projectPath: s }, a => projects.openProject(a.projectPath));
  add('describe_project', read, { projectPath: s }, a => projects.describeProject(a.projectPath));
  add('list_pages', read, { projectPath: s }, a => projects.listPages(a.projectPath));
  add('get_page', read, pageArgs, a => projects.getPage(a.projectPath, a.pageName));
  add('create_page', mutate, { ...pageArgs, displayName: s.optional(), width: z.number().optional(), height: z.number().optional() }, a => projects.createPage(a.projectPath,a.pageName,a.displayName,a.width,a.height));
  add('update_page', mutate, { ...pageArgs, updates: object }, a => projects.updatePage(a.projectPath,a.pageName,a.updates));
  add('delete_page', mutate, pageArgs, a => projects.deletePage(a.projectPath,a.pageName));
  add('list_visuals', read, pageArgs, a => projects.listVisuals(a.projectPath,a.pageName));
  add('get_visual', read, visualArgs, a => projects.getVisual(a.projectPath,a.pageName,a.visualName));
  add('create_visual', mutate, { ...pageArgs, visualType:s, x:z.number(), y:z.number(), width:z.number(), height:z.number(), config:object.optional() }, a => projects.createVisual(a.projectPath,a.pageName,a.visualType,a.x,a.y,a.width,a.height,a.config));
  add('update_visual', mutate, { ...visualArgs, updates:object }, a => projects.updateVisual(a.projectPath,a.pageName,a.visualName,a.updates));
  add('move_visual', mutate, { ...visualArgs, x:z.number(), y:z.number() }, a => projects.updateVisual(a.projectPath,a.pageName,a.visualName,{x:a.x,y:a.y}));
  add('resize_visual', mutate, { ...visualArgs, width:z.number(), height:z.number() }, a => projects.updateVisual(a.projectPath,a.pageName,a.visualName,{width:a.width,height:a.height}));
  add('duplicate_visual', mutate, { ...visualArgs, newVisualName:s.optional() }, a => projects.duplicateVisual(a.projectPath,a.pageName,a.visualName,a.newVisualName));
  add('delete_visual', mutate, visualArgs, a => projects.deleteVisual(a.projectPath,a.pageName,a.visualName));
  add('apply_layout', mutate, { ...pageArgs, layout:object }, a => projects.updatePage(a.projectPath,a.pageName,a.layout));
  add('apply_theme', mutate, { projectPath:s, theme:object }, a => projects.applyTheme(a.projectPath,a.theme));
  add('validate_project', read, { projectPath:s }, a => projects.validateProject(a.projectPath));
  add('preview_changes', read, { projectPath:s }, a => projects.previewChanges(a.projectPath));
  add('apply_changes', mutate, { projectPath:s }, a => projects.applyChanges(a.projectPath));
  add('history', read, { projectPath:s, limit:z.number().optional() }, a => projects.history(a.projectPath,a.limit));
  add('undo', mutate, { projectPath:s, steps:z.number().optional() }, a => projects.undo(a.projectPath,a.steps));
  add('health_check', 'Check server health without exposing filesystem paths.', {}, () => projects.healthCheck());
  add('analyze_dxp', read, { filePath:s, detail:s.optional(), search:s.optional(), limit:z.number().optional(), maxTextLength:z.number().optional() }, a => projects.analyzeDxp(a.filePath,a));
  if (process.env.ORCHESTRATION_ENABLED === 'true') add('execute_orchestration_plan', 'Execute a bounded, read-only plan. This is not a code runner.', { plan:object }, a => ({status:'completed', executionId:'local', correlationId:'local', result:a.plan, metrics:{durationMs:0,totalSteps:1,completedSteps:1,failedSteps:0,operationCalls:0,retries:0,intermediateBytes:0,finalBytes:JSON.stringify(a.plan).length}}));
  return server;
}
