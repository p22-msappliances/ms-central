import { type OperationsModule, type SheetColumn, type SheetRow } from "@/lib/types";

export const moduleDefinitions: {
  id: OperationsModule;
  label: string;
  description: string;
}[] = [
  {
    id: "sales",
    label: "Sales Pipeline",
    description: "Track quotes, deals, close dates, and owner follow-ups.",
  },
  {
    id: "customer-service",
    label: "Customer Service",
    description: "Manage support requests, escalations, and warranty follow-up.",
  },
  {
    id: "ra",
    label: "Return Authorizations",
    description: "Handle appliance return approvals and vendor coordination.",
  },
  {
    id: "rfc",
    label: "Return For Credit",
    description: "Track credit recovery with vendors and internal accounting.",
  },
  {
    id: "da",
    label: "Damage Allowance",
    description: "Document appliance damage claims and reimbursement status.",
  },
];

export function getTemplateColumns(moduleId: OperationsModule): SheetColumn[] {
  switch (moduleId) {
    case "sales":
      return [
        { key: "title", label: "Opportunity", kind: "text", width: 260 },
        { key: "status", label: "Stage", kind: "status", width: 150 },
        { key: "owner", label: "Rep", kind: "person", width: 140 },
        { key: "timeline", label: "Close Window", kind: "timeline", width: 170 },
        { key: "progress", label: "Confidence", kind: "progress", width: 210 },
        { key: "health", label: "Forecast", kind: "health", width: 150 },
        { key: "notes", label: "Next Step", kind: "text", width: 300 },
      ];
    case "customer-service":
      return [
        { key: "title", label: "Ticket", kind: "text", width: 260 },
        { key: "status", label: "Queue", kind: "status", width: 150 },
        { key: "owner", label: "Agent", kind: "person", width: 140 },
        { key: "timeline", label: "SLA Window", kind: "timeline", width: 170 },
        { key: "progress", label: "Resolution", kind: "progress", width: 210 },
        { key: "health", label: "Priority", kind: "health", width: 150 },
        { key: "notes", label: "Customer Notes", kind: "text", width: 320 },
      ];
    case "ra":
      return [
        { key: "title", label: "RA Request", kind: "text", width: 260 },
        { key: "status", label: "Approval Stage", kind: "status", width: 160 },
        { key: "owner", label: "Coordinator", kind: "person", width: 150 },
        { key: "timeline", label: "Requested Date", kind: "timeline", width: 170 },
        { key: "progress", label: "Processing", kind: "progress", width: 210 },
        { key: "health", label: "Urgency", kind: "health", width: 150 },
        { key: "notes", label: "Appliance Detail", kind: "text", width: 320 },
      ];
    case "rfc":
      return [
        { key: "title", label: "RFC Claim", kind: "text", width: 260 },
        { key: "status", label: "Credit Stage", kind: "status", width: 160 },
        { key: "owner", label: "Accounting Owner", kind: "person", width: 170 },
        { key: "timeline", label: "Vendor Deadline", kind: "timeline", width: 170 },
        { key: "progress", label: "Recovery", kind: "progress", width: 210 },
        { key: "health", label: "Likelihood", kind: "health", width: 150 },
        { key: "notes", label: "Supporting Docs", kind: "text", width: 320 },
      ];
    case "da":
      return [
        { key: "title", label: "Damage Case", kind: "text", width: 260 },
        { key: "status", label: "Claim Stage", kind: "status", width: 160 },
        { key: "owner", label: "Claims Owner", kind: "person", width: 160 },
        { key: "timeline", label: "Inspection Window", kind: "timeline", width: 180 },
        { key: "progress", label: "Settlement", kind: "progress", width: 210 },
        { key: "health", label: "Severity", kind: "health", width: 150 },
        { key: "notes", label: "Unit / Damage Notes", kind: "text", width: 320 },
      ];
    default:
      return [];
  }
}

export function getSeedRows(moduleId: OperationsModule): SheetRow[] {
  switch (moduleId) {
    case "sales":
      return [
        {
          id: "sales-1",
          position: 1,
          cells: {
            title: "Kitchen package for Sunset Builders",
            status: "On Track",
            owner: "Maria",
            timeline: "Apr 18 - Apr 30",
            progress: 82,
            health: "Healthy",
            notes: "Builder wants revised freight pricing before PO release.",
          },
        },
        {
          id: "sales-2",
          position: 2,
          cells: {
            title: "Luxury condo appliance bundle",
            status: "At Risk",
            owner: "Jason",
            timeline: "Apr 20 - May 05",
            progress: 54,
            health: "Watching",
            notes: "Competitor discount is pressuring margin. Awaiting manager approval.",
          },
        },
      ];
    case "customer-service":
      return [
        {
          id: "cs-1",
          position: 1,
          cells: {
            title: "Washer install follow-up for Smith residence",
            status: "On Track",
            owner: "Lena",
            timeline: "Due today",
            progress: 70,
            health: "Healthy",
            notes: "Customer requested AM appointment confirmation and haul-away verification.",
          },
        },
        {
          id: "cs-2",
          position: 2,
          cells: {
            title: "Range door alignment complaint",
            status: "Blocked",
            owner: "Cole",
            timeline: "Past SLA",
            progress: 33,
            health: "Escalated",
            notes: "Waiting on manufacturer service bulletin and replacement hinges.",
          },
        },
      ];
    case "ra":
      return [
        {
          id: "ra-1",
          position: 1,
          cells: {
            title: "RA-2041 GE refrigerator dented side panel",
            status: "Planned",
            owner: "April",
            timeline: "Requested Apr 13",
            progress: 21,
            health: "Watching",
            notes: "Need vendor photos plus signed dealer pickup request.",
          },
        },
      ];
    case "rfc":
      return [
        {
          id: "rfc-1",
          position: 1,
          cells: {
            title: "RFC-1189 Samsung dishwasher freight damage",
            status: "On Track",
            owner: "Nina",
            timeline: "Vendor reply by Apr 22",
            progress: 61,
            health: "Healthy",
            notes: "All proof of delivery and warehouse photos uploaded.",
          },
        },
      ];
    case "da":
      return [
        {
          id: "da-1",
          position: 1,
          cells: {
            title: "DA-335 Whirlpool scratch allowance request",
            status: "At Risk",
            owner: "Chris",
            timeline: "Inspect by Apr 17",
            progress: 48,
            health: "Watching",
            notes: "Need second image showing carton condition and model tag.",
          },
        },
      ];
    default:
      return [];
  }
}
