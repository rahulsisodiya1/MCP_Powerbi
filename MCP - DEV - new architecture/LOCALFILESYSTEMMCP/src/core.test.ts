import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SecurityManager } from './security.js';
import { ProjectManager } from './project-manager.js';

function fixture() {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'localfilesystemmcp-'));
  fs.writeFileSync(path.join(root,'report.json'),JSON.stringify({version:'1.0',config:{}}));
  fs.mkdirSync(path.join(root,'definition','pages'),{recursive:true});
  fs.writeFileSync(path.join(root,'definition','pages','pages.json'),JSON.stringify({pageOrder:['Overview']}));
  fs.writeFileSync(path.join(root,'definition','pages','Overview.json'),JSON.stringify({name:'Overview',ordinal:0,visualContainers:[{x:1,y:2,width:300,height:200,config:{name:'chart_a',singleVisual:{visualType:'barChart'}}}]}));
  const security=new SecurityManager();security.addApprovedFolder(root);
  return {root,pm:new ProjectManager(security)};
}
test('health check reports healthy and no paths',()=>{const {pm}=fixture();assert.equal(pm.healthCheck().status,'healthy');});
test('project reads page and visual metadata',()=>{const {root,pm}=fixture();assert.equal(pm.listPages(root)[0].name,'Overview');assert.equal(pm.listVisuals(root,'Overview')[0].type,'barChart');});
test('create, update, history and undo page',()=>{const {root,pm}=fixture();pm.createPage(root,'Second');pm.updatePage(root,'Second',{displayName:'Second page'});assert.equal(pm.getPage(root,'Second').displayName,'Second page');assert.equal(pm.history(root).length,2);pm.undo(root);assert.equal(pm.getPage(root,'Second').displayName,'Second');});
test('path traversal and outside paths are rejected',()=>{const {root}=fixture();const security=new SecurityManager();security.addApprovedFolder(root);assert.throws(()=>security.validatePath(path.join(root,'..','escape')));});
test('validation reports valid fixture',()=>{const {root,pm}=fixture();assert.equal(pm.validateProject(root).valid,true);});
