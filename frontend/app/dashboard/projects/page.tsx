'use client'

import axios from "axios";
import { ArrowLeft, CheckCircle2, ChevronDown, LoaderCircle, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import instance from "@/services/api-client";

type Project = { id: string; name: string; slug: string };
type Organization = { id: string; name: string; projects: Project[] };
type ApiError = { error?: string };

const actions = [
  { value: "redact", label: "Redact", description: "Replace detected PII with a safe placeholder." },
  { value: "block", label: "Block", description: "Stop the request when PII is detected." },
  { value: "flag", label: "Flag", description: "Allow the request and create a review event." },
] as const;

export default function ProjectsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectSlug, setProjectSlug] = useState("");
  const [policyName, setPolicyName] = useState("PII protection");
  const [description, setDescription] = useState("Detect and protect personally identifiable information.");
  const [ruleName, setRuleName] = useState("Personal information detection");
  const [action, setAction] = useState<(typeof actions)[number]["value"]>("redact");
  const [threshold, setThreshold] = useState("0.8");
  const [enabled, setEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [isSavingPolicy, setIsSavingPolicy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const selectedOrganization = useMemo(
    () => organizations.find((organization) => organization.id === organizationId),
    [organizations, organizationId],
  );
  const selectedProject = selectedOrganization?.projects.find((project) => project.id === projectId);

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

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    if (!organizationId) {
      setMessage({ type: "error", text: "Select an organization before creating a project." });
      return;
    }

    setIsCreatingProject(true);
    try {
      const response = await instance.post<{ project: Project }>("/v1/products", {
        organization_id: organizationId,
        name: projectName,
        ...(projectSlug.trim() && { slug: projectSlug }),
      });
      const createdProject = response.data.project;
      setOrganizations((current) => current.map((organization) => organization.id === organizationId
        ? { ...organization, projects: [...organization.projects, createdProject] }
        : organization));
      setProjectId(createdProject.id);
      setProjectName("");
      setProjectSlug("");
      setMessage({ type: "success", text: `${createdProject.name} was created and selected.` });
    } catch (error: unknown) {
      const apiError = axios.isAxiosError<ApiError>(error) ? error.response?.data?.error : undefined;
      setMessage({ type: "error", text: apiError ?? "Unable to create the project." });
    } finally {
      setIsCreatingProject(false);
    }
  }

  async function handleCreatePolicy(event: FormEvent<HTMLFormElement>) {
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

    setIsSavingPolicy(true);
    try {
      await instance.post("/v1/guardrail-policies", {
        organization_id: organizationId,
        project_id: projectId,
        name: policyName,
        description,
        enabled,
        guardrail_detection_rules: [{
          type: "pii",
          name: ruleName,
          action,
          enabled,
          threshold: numericThreshold,
          config: {},
          priority: 1,
        }],
        guardrail_transformation_rules: [],
      });
      setMessage({ type: "success", text: "PII protection policy created successfully." });
    } catch (error: unknown) {
      const apiError = axios.isAxiosError<ApiError>(error) ? error.response?.data?.error : undefined;
      setMessage({ type: "error", text: apiError ?? "Unable to create the PII protection policy." });
    } finally {
      setIsSavingPolicy(false);
    }
  }

  return (
    <div className="dashboard-page rule-page">
      <div className="rule-page-heading">
        <div>
          <Link className="dashboard-back-link" href="/dashboard"><ArrowLeft aria-hidden="true" /> Back to overview</Link>
          <p className="dashboard-eyebrow">Projects / Guardrails</p>
          <h1>Create a project</h1>
          <p className="dashboard-subtitle">Create a workspace project and configure its first PII protection rule.</p>
        </div>
        <div className="rule-page-badge"><ShieldCheck aria-hidden="true" /><span>Project setup</span></div>
      </div>

      {message && <div className={`rule-form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"}>{message.type === "success" && <CheckCircle2 aria-hidden="true" />}<span>{message.text}</span></div>}

      <section className="dashboard-panel project-create-panel">
        <div className="rule-section-heading"><span className="rule-step">01</span><div><h2>New project</h2><p>Projects group your models, API keys, routing, and guardrail policies.</p></div></div>
        <form className="project-create-form" onSubmit={handleCreateProject}>
          <label className="rule-field"><span>Organization</span><div className="rule-select-wrap"><select value={organizationId} onChange={(event) => handleOrganizationChange(event.target.value)} disabled={isLoading} required><option value="">Select an organization</option>{organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select><ChevronDown aria-hidden="true" /></div></label>
          <label className="rule-field"><span>Project name</span><input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="e.g. Customer support AI" required /></label>
          <label className="rule-field"><span>Slug <small>Optional</small></span><input value={projectSlug} onChange={(event) => setProjectSlug(event.target.value)} placeholder="customer-support-ai" /></label>
          <button className="dashboard-primary-button project-create-button" type="submit" disabled={isCreatingProject || isLoading}>{isCreatingProject ? <LoaderCircle className="button-spinner" aria-hidden="true" /> : <Plus aria-hidden="true" />}{isCreatingProject ? "Creating..." : "Create project"}</button>
        </form>
        {selectedOrganization && <div className="project-list"><span className="project-list-label">Projects in {selectedOrganization.name}</span>{selectedOrganization.projects.length ? selectedOrganization.projects.map((project) => <button className={`project-list-item${project.id === projectId ? " selected" : ""}`} type="button" key={project.id} onClick={() => setProjectId(project.id)}><span>{project.name}</span><small>{project.slug}</small></button>) : <p>No projects yet. Create the first one above.</p>}</div>}
      </section>

      <div className="rule-builder-grid project-policy-section">
        <form className="dashboard-panel rule-form" onSubmit={handleCreatePolicy}>
          <div className="rule-section-heading"><span className="rule-step">02</span><div><h2>Add PII protection</h2><p>Configure how personally identifiable information should be handled.</p></div></div>
          <label className="rule-field"><span>Selected project</span><div className="rule-select-wrap"><select value={projectId} onChange={(event) => setProjectId(event.target.value)} disabled={!selectedOrganization?.projects.length} required><option value="">Select a project</option>{selectedOrganization?.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><ChevronDown aria-hidden="true" /></div></label>
          <label className="rule-field"><span>Policy name</span><input value={policyName} onChange={(event) => setPolicyName(event.target.value)} required /></label>
          <label className="rule-field"><span>Description <small>Optional</small></span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} /></label>
          <label className="rule-field"><span>Rule name</span><input value={ruleName} onChange={(event) => setRuleName(event.target.value)} required /></label>
          <fieldset className="rule-field action-field"><legend>Response action</legend><div className="action-options">{actions.map((item) => <label className={`action-option${action === item.value ? " selected" : ""}`} key={item.value}><input type="radio" name="action" value={item.value} checked={action === item.value} onChange={() => setAction(item.value)} /><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}</div></fieldset>
          <label className="rule-field"><span>Confidence threshold</span><input type="number" min="0" max="1" step="0.05" value={threshold} onChange={(event) => setThreshold(event.target.value)} required /></label>
          <label className="rule-toggle"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /><span><strong>Enable this rule immediately</strong><small>Requests will be evaluated as soon as the policy is active.</small></span></label>
          <div className="rule-form-footer"><Link href="/dashboard">Cancel</Link><button className="dashboard-primary-button" type="submit" disabled={isSavingPolicy || !selectedProject}>{isSavingPolicy && <LoaderCircle className="button-spinner" aria-hidden="true" />}{isSavingPolicy ? "Saving policy..." : "Create PII policy"}</button></div>
        </form>
        <aside className="dashboard-panel rule-preview"><div className="panel-kicker">Live preview</div><h2>{selectedProject?.name ?? "Select a project"}</h2><p>{description}</p><div className="preview-divider" /><div className="preview-rule"><span className="preview-rule-icon"><ShieldCheck aria-hidden="true" /></span><div><strong>{ruleName}</strong><small>PII detection · {action}</small></div><span className="preview-enabled">{enabled ? "Active" : "Draft"}</span></div></aside>
      </div>
    </div>
  );
}
