import { t } from "@lingui/core/macro";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
} from "lucide-react";

import { authClient } from "@kan/auth/client";
import type { McpCatalog } from "@kan/mcp";

import Badge, { CodeChip } from "~/components/Badge";
import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import Input from "~/components/Input";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { useClipboard } from "~/hooks/useClipboard";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import NewApiKeyModal from "./components/NewApiKeyModal";

interface McpSettingsProps {
  catalog: McpCatalog;
}

export default function McpSettings({ catalog }: McpSettingsProps) {
  const { modalContentType, openModal, isOpen } = useModal();
  const { showPopup } = usePopup();
  const { copy: copyEndpoint, copied: endpointCopied } = useClipboard({
    timeout: 2000,
  });
  const { copy: copySnippet, copied: snippetCopied } = useClipboard({
    timeout: 2000,
  });

  const [origin, setOrigin] = useState("http://localhost:3000");
  const [selectedClient, setSelectedClient] = useState<"cursor" | "claude">(
    "cursor",
  );
  const [toolSearch, setToolSearch] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const endpointUrl = `${origin}/api/mcp`;

  const { data: apiKeysData } = useQuery({
    queryKey: ["apiKeys"],
    queryFn: () => authClient.apiKey.list(),
  });

  const apiKeys = apiKeysData?.data ?? [];

  const handleCopyEndpoint = () => {
    copyEndpoint(endpointUrl);
    showPopup({
      header: t`Copied to clipboard`,
      message: t`MCP endpoint copied to clipboard`,
      icon: "success",
    });
  };

  const cursorSnippet = useMemo(() => {
    return JSON.stringify(
      {
        mcpServers: {
          kan: {
            url: endpointUrl,
            headers: {
              Authorization: "Bearer <YOUR_API_KEY>",
            },
          },
        },
      },
      null,
      2,
    );
  }, [endpointUrl]);

  const claudeSnippet = useMemo(() => {
    return JSON.stringify(
      {
        mcpServers: {
          kan: {
            command: "npx",
            args: [
              "-y",
              "mcp-remote",
              endpointUrl,
              "--header",
              "Authorization: Bearer <YOUR_API_KEY>",
            ],
          },
        },
      },
      null,
      2,
    );
  }, [endpointUrl]);

  const activeSnippet =
    selectedClient === "cursor" ? cursorSnippet : claudeSnippet;

  const handleCopySnippet = () => {
    copySnippet(activeSnippet);
    showPopup({
      header: t`Copied to clipboard`,
      message: t`Client configuration copied to clipboard`,
      icon: "success",
    });
  };

  const toggleCategory = (categoryKey: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  const normalizedSearch = toolSearch.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedSearch) return catalog.categories;

    return catalog.categories
      .map((cat) => ({
        ...cat,
        tools: cat.tools.filter(
          (tool) =>
            tool.name.toLowerCase().includes(normalizedSearch) ||
            tool.description.toLowerCase().includes(normalizedSearch),
        ),
      }))
      .filter((cat) => cat.tools.length > 0);
  }, [catalog.categories, normalizedSearch]);

  const totalFilteredTools = useMemo(() => {
    return filteredCategories.reduce(
      (acc, cat) => acc + cat.tools.length,
      0,
    );
  }, [filteredCategories]);

  return (
    <>
      <PageHead title={t`Settings | MCP`} />

      <div className="mb-8 space-y-6">
        {/* Section 1: Server Status & Endpoint */}
        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Model Context Protocol (MCP)`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`Connect AI assistants and coding agents to your Kan boards via standard Streamable HTTP MCP.`}
              </p>
            </div>
            <Badge
              tone="success"
              size="md"
              value={t`Available · Streamable HTTP`}
            />
          </div>

          <div className="mt-5 rounded-card border border-default bg-surface-muted p-4">
            <label className="text-xs font-medium uppercase tracking-wider text-subtle">
              {t`Hosted MCP Server Endpoint`}
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 rounded-[var(--radius-md)] border border-control bg-code-bg px-3 py-2 shadow-flat">
                <span className="shrink-0 rounded-[var(--radius-sm)] bg-accent-soft px-1.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-mono text-accent">
                  POST
                </span>
                <input
                  type="text"
                  readOnly
                  value={endpointUrl}
                  className="w-full border-0 bg-transparent p-0 font-mono text-xs tracking-mono text-primary focus:ring-0 sm:text-sm"
                />
              </div>
              <div className="shrink-0">
                <Button
                  variant="secondary"
                  iconLeft={
                    endpointCopied ? (
                      <Check className="h-4 w-4 text-status-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )
                  }
                  onClick={handleCopyEndpoint}
                >
                  {endpointCopied ? t`Copied` : t`Copy`}
                </Button>
              </div>
            </div>
            <p className="mt-2 text-xs text-secondary">
              {t`Accepts POST requests using the MCP Streamable HTTP transport with Bearer token authentication.`}
            </p>
          </div>
        </section>

        {/* Section 2: API Keys & Authentication */}
        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Authentication`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`MCP requests require a Kan API key provided as an Authorization Bearer header.`}
              </p>
            </div>
            <Button variant="primary" onClick={() => openModal("NEW_API_KEY")}>
              {t`Create API key`}
            </Button>
          </div>

          <div className="mt-4">
            {apiKeys.length > 0 ? (
              <div className="rounded-card border border-default bg-surface-muted p-4">
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span>
                    {t`Active API keys:`}{" "}
                    <strong className="font-semibold text-primary">
                      {apiKeys.length}
                    </strong>
                  </span>
                  <Link
                    href="/settings/api"
                    className="font-medium text-accent hover:underline"
                  >
                    {t`Manage API keys →`}
                  </Link>
                </div>
                <ul className="mt-3 divide-y divide-[var(--border-default)] border-t border-default">
                  {apiKeys.slice(0, 3).map((key) => (
                    <li
                      key={key.id}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-primary">
                          {key.name}
                        </span>
                        {key.start && <CodeChip>{key.start}...</CodeChip>}
                      </div>
                      <span className="text-subtle">
                        {new Date(key.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-card border border-dashed border-strong bg-surface-muted p-6 text-center">
                <p className="text-sm text-secondary">
                  {t`You do not have any active API keys. Create one to authenticate your MCP client.`}
                </p>
                <div className="mt-3">
                  <Button
                    variant="secondary"
                    onClick={() => openModal("NEW_API_KEY")}
                  >
                    {t`Generate key`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Client Configuration */}
        <section className="rounded-card border border-default bg-surface p-5">
          <h2 className="text-sm font-semibold text-primary">
            {t`Client Configuration`}
          </h2>
          <p className="mt-1 text-sm text-secondary">
            {t`Add Kan to your AI workspace configuration file.`}
          </p>

          <div className="mt-4 overflow-hidden rounded-card border border-default bg-code-bg">
            <div className="flex items-center justify-between gap-2 border-b border-default bg-code-header px-3 py-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="~/.cursor/mcp.json"
                  onClick={() => setSelectedClient("cursor")}
                  className={`rounded-[var(--radius-md)] px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring ${
                    selectedClient === "cursor"
                      ? "bg-surface text-primary shadow-flat ring-1 ring-inset ring-default"
                      : "text-secondary hover:bg-surface-hover hover:text-primary"
                  }`}
                >
                  {t`Cursor`}
                </button>
                <button
                  type="button"
                  title="claude_desktop_config.json"
                  onClick={() => setSelectedClient("claude")}
                  className={`rounded-[var(--radius-md)] px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring ${
                    selectedClient === "claude"
                      ? "bg-surface text-primary shadow-flat ring-1 ring-inset ring-default"
                      : "text-secondary hover:bg-surface-hover hover:text-primary"
                  }`}
                >
                  {t`Claude Desktop`}
                </button>
              </div>
              <div className="shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  iconLeft={
                    snippetCopied ? (
                      <Check className="h-3.5 w-3.5 text-status-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )
                  }
                  onClick={handleCopySnippet}
                >
                  {snippetCopied ? t`Copied` : t`Copy config`}
                </Button>
              </div>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed tracking-mono text-code-text">
              <code>{activeSnippet}</code>
            </pre>
          </div>
        </section>

        {/* Section 4: Available Tools Catalog (Derived dynamically from canonical registry) */}
        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-primary">
                {t`Available Tools`}
              </h2>
              <Badge
                tone="neutral"
                size="sm"
                plain
                value={
                  totalFilteredTools === catalog.totalTools
                    ? `${catalog.totalTools} tools`
                    : `${totalFilteredTools} of ${catalog.totalTools} tools`
                }
              />
            </div>

            <div className="w-full sm:w-64">
              <Input
                type="text"
                placeholder={t`Filter tools...`}
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                className="py-1.5 text-xs"
              />
            </div>
          </div>

          <p className="mt-1 text-sm text-secondary">
            {t`These canonical tools are registered and available to AI models calling your Kan MCP endpoint.`}
          </p>

          {/* Categories accordion */}
          <div className="mt-4 space-y-3">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => {
                const isCollapsed = Boolean(collapsedCategories[category.key]);

                return (
                  <div
                    key={category.key}
                    className="overflow-hidden rounded-card border border-default bg-surface-muted"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategory(category.key)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-accent-ring"
                    >
                      <div className="flex items-center gap-2">
                        {isCollapsed ? (
                          <ChevronRight className="h-4 w-4 text-subtle" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-subtle" />
                        )}
                        <span className="text-sm font-medium text-primary">
                          {category.name}
                        </span>
                        <Badge
                          tone="neutral"
                          size="sm"
                          plain
                          value={category.tools.length}
                        />
                      </div>
                    </button>

                    {!isCollapsed && (
                      <div className="border-t border-default bg-surface">
                        <div className="divide-y divide-[var(--border-default)]">
                          {category.tools.map((tool) => (
                            <div
                              key={tool.name}
                              className="flex flex-col gap-1.5 px-4 py-2.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-center sm:gap-4"
                            >
                              <div className="w-52 shrink-0">
                                <CodeChip className="text-accent">
                                  {tool.name}
                                </CodeChip>
                              </div>
                              <span className="text-xs text-secondary">
                                {tool.description}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="rounded-card border border-dashed border-strong bg-surface-muted p-6 text-center text-xs text-secondary">
                {t`No tools matching "${toolSearch}"`}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* API Key Modals */}
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "NEW_API_KEY"}
      >
        <NewApiKeyModal />
      </Modal>

      {/* Global Modals */}
      <Modal
        modalSize="md"
        isVisible={isOpen && modalContentType === "NEW_FEEDBACK"}
      >
        <FeedbackModal />
      </Modal>
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "NEW_WORKSPACE"}
      >
        <NewWorkspaceForm />
      </Modal>
    </>
  );
}
