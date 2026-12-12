'use client'

import axios from "axios";
import { ArrowLeft, CheckCircle2, ChevronDown, LoaderCircle, Plus, PanelsTopLeft } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import instance from "@/services/api-client";

type Project = { id: string; name: string; slug: string };
type Organization = { id: string; name: string; projects: Project[] };
type ApiError = { error?: string };

export default function ProjectsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectSlug, setProjectSlug] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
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

  return (
    <div className="dashboard-page rule-page">
      <div className="rule-page-heading">
        <div>
          <Link className="dashboard-back-link" href="/dashboard"><ArrowLeft aria-hidden="true" /> Back to overview</Link>
          <p className="dashboard-eyebrow">Workspace / Projects</p>
          <h1>Create a project</h1>
          <p className="dashboard-subtitle">Create and manage the projects that group your AI applications and resources.</p>
        </div>
        <div className="rule-page-badge"><PanelsTopLeft aria-hidden="true" /><span>Project setup</span></div>
      </div>

      {message && <div className={`rule-form-message ${message.type}`} role={message.type === "error" ? "alert" : "status"}>{message.type === "success" && <CheckCircle2 aria-hidden="true" />}<span>{message.text}</span></div>}

      <section className="dashboard-panel project-create-panel">
        <div className="rule-section-heading"><span className="rule-step">01</span><div><h2>New project</h2><p>Projects group your models, API keys, routing rules, and guardrails.</p></div></div>
        <form className="project-create-form" onSubmit={handleCreateProject}>
          <label className="rule-field"><span>Organization</span><div className="rule-select-wrap"><select value={organizationId} onChange={(event) => handleOrganizationChange(event.target.value)} disabled={isLoading} required><option value="">Select an organization</option>{organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select><ChevronDown aria-hidden="true" /></div></label>
          <label className="rule-field"><span>Project name</span><input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="e.g. Customer support AI" required /></label>
          <label className="rule-field"><span>Slug <small>Optional</small></span><input value={projectSlug} onChange={(event) => setProjectSlug(event.target.value)} placeholder="customer-support-ai" /></label>
          <button className="dashboard-primary-button project-create-button" type="submit" disabled={isCreatingProject || isLoading}>{isCreatingProject ? <LoaderCircle className="button-spinner" aria-hidden="true" /> : <Plus aria-hidden="true" />}{isCreatingProject ? "Creating..." : "Create project"}</button>
        </form>
      </section>

      <section className="dashboard-panel project-list-panel">
        <div className="dashboard-panel-heading"><div><p className="panel-kicker">Workspace projects</p><h2>{selectedOrganization ? `Projects in ${selectedOrganization.name}` : "Projects"}</h2></div><span className="project-count">{selectedOrganization?.projects.length ?? 0} projects</span></div>
        <div className="project-list project-list-grid">
          {selectedOrganization?.projects.length ? selectedOrganization.projects.map((project) => <button className={`project-list-item${project.id === projectId ? " selected" : ""}`} type="button" key={project.id} onClick={() => setProjectId(project.id)}><span>{project.name}</span><small>{project.slug}</small></button>) : <p>No projects yet. Create the first one above.</p>}
        </div>
      </section>
    </div>
  );
}
