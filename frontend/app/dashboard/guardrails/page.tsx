'use client'

import axios from "axios";
import { ArrowLeft, CheckCircle2, ChevronDown, CircleHelp, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import instance from "@/services/api-client";

type Project = {
  id: string;
  name: string;
  slug: string;
};

type Organization = {
  id: string;
  name: string;
  projects: Project[];
};

type ApiError = {
  error?: string;
};

const actions = [
  { value: "redact", label: "Redact", description: "Replace detected PII with a safe placeholder." },
  { value: "block", label: "Block", description: "Stop the request when PII is detected." },
  { value: "flag", label: "Flag", description: "Allow the request and create a review event." },
] as const;

const transformationTypes = [
  { value: "mask", label: "Mask", description: "Replace detected values with a safe placeholder." },
  { value: "remove", label: "Remove", description: "Remove detected values from the request." },
  { value: "tokenize", label: "Tokenize", description: "Replace detected values with a reversible token." },
] as const;

export default function PiiRulesPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [policyName, setPolicyName] = useState("PII protection");
  const [description, setDescription] = useState("Detect and protect personally identifiable information.");
  const [ruleName, setRuleName] = useState("Personal information detection");
  const [action, setAction] = useState<(typeof actions)[number]["value"]>("redact");
  const [threshold, setThreshold] = useState("0.8");
  const [enabled, setEnabled] = useState(true);
  const [transformationType, setTransformationType] = useState<(typeof transformationTypes)[number]["value"]>("mask");
  const [transformationRuleName, setTransformationRuleName] = useState("Mask detected personal information");
  const [transformationAction, setTransformationAction] = useState<(typeof actions)[number]["value"]>("redact");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const selectedOrganization = useMemo(
    () => organizations.find((organization) => organization.id === organizationId),
    [organizations, organizationId],
  );

  useEffect(() => {
    async function loadOrganizations() {
      try {
        const response = await instance.get<{ organizations: Organization[] }>("/v1/organizations");
        const availableOrganizations = response.data.organizations ?? [];
        setOrganizations(availableOrganizations);
        setOrganizationId(availableOrganizations[0]?.id ?? "");
        setProjectId(availableOrganizations[0]?.projects[0]?.id ?? "");
      } catch {
        setMessage({ type: "error", text: "Unable to load organizations and projects." });
      } finally {
        setIsLoading(false);
      }
    }

    void loadOrganizations();
  }, []);

  function handleOrganizationChange(nextOrganizationId: string) {
    const organization = organizations.find((item) => item.id === nextOrganizationId);
    setOrganizationId(nextOrganizationId);
    setProjectId(organization?.projects[0]?.id ?? "");
    setMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    if (!organizationId || !projectId) {
      setMessage({ type: "error", text: "Select an organization and project before saving the rule." });
      return;
    }

    const numericThreshold = Number(threshold);
    if (!Number.isFinite(numericThreshold) || numericThreshold < 0 || numericThreshold > 1) {
      setMessage({ type: "error", text: "Threshold must be a number between 0 and 1." });
      return;
    }

    setIsSaving(true);
    try {
      const policyResponse = await instance.post<{
        guardrailPolicy?: { guardrail_detection_rules?: Array<{ id: string }> };
      }>("/v1/guardrail-policies", {
        organization_id: organizationId,
        project_id: projectId,
        name: policyName,
        description,
        enabled,
        guardrail_detection_rules: [
          {
            type: "pii",
            name: ruleName,
            action,
            enabled,
            threshold: numericThreshold,
            config: {},
            priority: 1,
          },
        ],
      });

      const detectionRuleId = policyResponse.data.guardrailPolicy?.guardrail_detection_rules?.[0]?.id;
      if (!detectionRuleId) {
        throw new Error("The detection rule ID was not returned by the policy API.");
      }

      await instance.post("/v1/guardrail-transformation-rules", {
        detection_rule_id: detectionRuleId,
        type: transformationType,
        name: transformationRuleName,
        action: transformationAction,
        enabled,
        config: {},
        priority: 1,
      });
      setMessage({ type: "success", text: "PII protection policy and transformation rule created successfully." });
    } catch (error: unknown) {
      const apiError = axios.isAxiosError<ApiError>(error) ? error.response?.data?.error : undefined;
      setMessage({ type: "error", text: apiError ?? "Unable to create the PII protection policy." });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="dashboard-page rule-page">
      <div className="rule-page-heading">
        <div>
          <Link className="dashboard-back-link" href="/dashboard"><ArrowLeft aria-hidden="true" /> Back to overview</Link>
          <p className="dashboard-eyebrow">Projects / Guardrails</p>
          <h1>Add PII protection</h1>
          <p className="dashboard-subtitle">Create a detection policy that identifies personally identifiable information in AI requests.</p>
        </div>
        <div className="rule-page-badge"><ShieldCheck aria-hidden="true" /><span>Policy builder</span></div>
      </div>

      {message && (
        <div className={`rule-form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"}>
          {message.type === "success" && <CheckCircle2 aria-hidden="true" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="rule-builder-grid">
        <form className="dashboard-panel rule-form" onSubmit={handleSubmit}>
          <div className="rule-section-heading"><span className="rule-step">01</span><div><h2>Policy details</h2><p>Choose where this protection should be applied.</p></div></div>

          {isLoading ? (
            <div className="rule-loading"><LoaderCircle aria-hidden="true" /> Loading projects...</div>
          ) : (
            <>
              <label className="rule-field"><span>Organization</span><div className="rule-select-wrap"><select value={organizationId} onChange={(event) => handleOrganizationChange(event.target.value)}><option value="">Select an organization</option>{organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select><ChevronDown aria-hidden="true" /></div></label>
              <label className="rule-field"><span>Project</span><div className="rule-select-wrap"><select value={projectId} onChange={(event) => setProjectId(event.target.value)} disabled={!selectedOrganization?.projects.length}><option value="">{selectedOrganization?.projects.length ? "Select a project" : "No projects available"}</option>{selectedOrganization?.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><ChevronDown aria-hidden="true" /></div></label>
            </>
          )}

          <label className="rule-field"><span>Policy name</span><input value={policyName} onChange={(event) => setPolicyName(event.target.value)} placeholder="PII protection" required /></label>
          <label className="rule-field"><span>Description <small>Optional</small></span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Describe what this policy protects." /></label>

          <div className="rule-section-heading rule-section-spaced"><span className="rule-step">02</span><div><h2>Detection rule</h2><p>Configure how detected PII should be handled.</p></div></div>
          <label className="rule-field"><span>Rule name</span><input value={ruleName} onChange={(event) => setRuleName(event.target.value)} placeholder="Personal information detection" required /></label>
          <fieldset className="rule-field action-field"><legend>Response action</legend><div className="action-options">{actions.map((item) => <label className={`action-option${action === item.value ? " selected" : ""}`} key={item.value}><input type="radio" name="action" value={item.value} checked={action === item.value} onChange={() => setAction(item.value)} /><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}</div></fieldset>
          <label className="rule-field"><span>Confidence threshold <CircleHelp aria-label="A higher threshold requires greater confidence before the rule is applied." /></span><div className="threshold-input"><input type="number" min="0" max="1" step="0.05" value={threshold} onChange={(event) => setThreshold(event.target.value)} required /><small>0–1</small></div></label>
          <label className="rule-toggle"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /><span><strong>Enable this rule immediately</strong><small>Requests will be evaluated as soon as the policy is active.</small></span></label>

          <div className="rule-section-heading rule-section-spaced"><span className="rule-step">03</span><div><h2>Transformation rule</h2><p>Choose how detected PII should be transformed before forwarding the request.</p></div></div>
          <label className="rule-field"><span>Rule name</span><input value={transformationRuleName} onChange={(event) => setTransformationRuleName(event.target.value)} placeholder="Mask detected personal information" required /></label>
          <label className="rule-field"><span>Transformation type</span><div className="rule-select-wrap"><select value={transformationType} onChange={(event) => setTransformationType(event.target.value as (typeof transformationTypes)[number]["value"])}>{transformationTypes.map((item) => <option key={item.value} value={item.value}>{item.label} — {item.description}</option>)}</select><ChevronDown aria-hidden="true" /></div></label>
          <fieldset className="rule-field action-field"><legend>Transformation action</legend><div className="action-options">{actions.map((item) => <label className={`action-option${transformationAction === item.value ? " selected" : ""}`} key={`transformation-${item.value}`}><input type="radio" name="transformation-action" value={item.value} checked={transformationAction === item.value} onChange={() => setTransformationAction(item.value)} /><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}</div></fieldset>

          <div className="rule-form-footer"><Link href="/dashboard">Cancel</Link><button className="dashboard-primary-button" type="submit" disabled={isSaving || isLoading}>{isSaving && <LoaderCircle className="button-spinner" aria-hidden="true" />}{isSaving ? "Saving policy..." : "Create PII policy"}</button></div>
        </form>

        <aside className="dashboard-panel rule-preview">
          <div className="panel-kicker">Live preview</div><h2>{policyName || "PII protection"}</h2><p>{description || "Your policy description will appear here."}</p>
          <div className="preview-divider" />
          <div className="preview-rule"><span className="preview-rule-icon"><ShieldCheck aria-hidden="true" /></span><div><strong>{ruleName || "Detection rule"}</strong><small>PII detection · {action}</small></div><span className="preview-enabled">{enabled ? "Active" : "Draft"}</span></div>
          <div className="preview-rule"><span className="preview-rule-icon"><ShieldCheck aria-hidden="true" /></span><div><strong>{transformationRuleName || "Transformation rule"}</strong><small>{transformationType} · {transformationAction}</small></div><span className="preview-enabled">{enabled ? "Active" : "Draft"}</span></div>
          <div className="preview-tip"><CircleHelp aria-hidden="true" /><p><strong>About PII detection</strong><br />This rule is sent to the TrustForge safety service to detect sensitive personal information before it reaches your model.</p></div>
        </aside>
      </div>
    </div>
  );
}
