import path from 'node:path';
import fs from 'node:fs';

export class SecurityManager {
  private approved: string[] = [];
  addApprovedFolder(folder: string, _recursive = true) { this.approved.push(path.resolve(folder)); }
  validatePath(input: string) {
    if (input.includes('..')) throw new Error('Path traversal is not allowed');
    const full = path.resolve(input);
    const roots = this.approved.length ? this.approved : [path.resolve(process.cwd())];
    if (!roots.some(root => full === root || full.startsWith(root + path.sep))) throw new Error('Path is outside approved folders');
    return full;
  }
  validateProjectPath(input: string) {
    const full = this.validatePath(input);
    if (!fs.statSync(full).isDirectory()) throw new Error('Project path must be a directory');
    const valid = fs.existsSync(path.join(full,'report.json')) || fs.existsSync(path.join(full,'definition','report.json')) || fs.readdirSync(full).some(f=>f.toLowerCase().endsWith('.pbip'));
    if (!valid) throw new Error('Project folder does not contain a Power BI project');
    return full;
  }
  sanitizeLogPath(p: string) { return p.split(/[\\/]/).slice(-3).join('/'); }
}
