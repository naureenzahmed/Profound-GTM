// Activity Mapping by Workspaces: all workspaces, metrics, timeline metrics, workspaces by stage, goals, Pull
// analytics, the Workspace Analysis Table, then the spreadsheet. The metrics, timeline and spreadsheet
// share one period and one set of filters (see workspace-sheet.js).

import { workspaceAnalyticsView, bindWorkspaceAnalytics } from './workspace-analytics.js';
import { allWorkspacesView, stagesView, bindStages } from './workspace-stages.js';
import { goalsView } from './goals.js';
import { pivotView, bindPivot } from './pivot.js';
import { metricsView, timelineView, sheetView, bindSheet } from './workspace-sheet.js';

export function activityView() {
  return `
    ${allWorkspacesView()}
    ${metricsView()}
    ${timelineView()}
    ${stagesView()}
    ${goalsView()}
    ${workspaceAnalyticsView()}
    ${pivotView()}
    ${sheetView()}`;
}

export function bindActivity(root) {
  bindPivot(root);
  bindWorkspaceAnalytics(root);
  bindStages(root, bindSheet(root));
}
