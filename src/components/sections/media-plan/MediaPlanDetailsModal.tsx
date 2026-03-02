"use client";

import React, { useMemo, useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaBullseye,
  FaBullhorn,
  FaCalendarAlt,
  FaChartLine,
  FaClipboardList,
  FaFlag,
  FaLightbulb,
  FaMoneyBillWave,
  FaUser,
  FaUsers,
  FaFlagCheckered,
  FaCheckCircle,
  FaTimesCircle,
  FaTimes,
  FaSave,
  FaEdit,
} from "react-icons/fa";
import { FiLoader } from "react-icons/fi";
import { toast } from "react-toastify";
import { useUpdateMediaPlan } from "@/hooks/mediaHooks";
import { useQueryClient } from "@tanstack/react-query";
import {
  EditableSectionCard,
  TextInput,
  TextArea,
  NumberInput,
  EditableStringList,
  ArrayItemCard,
  AddItemButton,
  useEditState,
} from "./EditableSection";

/* ── tiny helpers (inline so no extra deps needed) ── */

function InfoRow({ label, value }: { label: string; value: any }) {
  if (!value) return null;
  return (
    <div className="py-1">
      <span className="text-xs font-medium text-primary">{label}</span>
      <p className="text-sm text-muted-foreground">{String(value)}</p>
    </div>
  );
}

function ListGroup({ label, items }: { label: string; items: any[] | undefined | null }) {
  if (!items || !Array.isArray(items) || items.length === 0) return null;
  return (
    <div className="py-1">
      <span className="text-xs font-medium text-primary">{label}</span>
      <ul className="list-disc list-inside text-sm text-muted-foreground ml-2">
        {items.map((item, i) => (
          <li key={i}>{typeof item === "string" ? item : JSON.stringify(item)}</li>
        ))}
      </ul>
    </div>
  );
}

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background/50 border rounded-xl p-5 space-y-3">
      <h3 className="text-base font-bold flex items-center gap-2">
        {icon} {title}
      </h3>
      {children}
    </div>
  );
}

/* ── deep-clone helper ── */
function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

interface MediaPlanDetailsModalProps {
  open: boolean;
  onClose: () => void;
  data: any;
  onApprove?: (data: any) => void;
  onReject?: (data: any) => void;
  onReprompt?: (data: any) => void;
}

function MediaPlanDetailsModal({
  open,
  onClose,
  data,
  onApprove,
  onReject,
  onReprompt,
}: MediaPlanDetailsModalProps) {
  /* ── Edit state management ── */
  const [editSections, setEditSections] = useState<Record<string, boolean>>({});
  const [drafts, setDrafts] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [localData, setLocalData] = useState<any>(null);

  const queryClient = useQueryClient();
  const { mutateAsync: saveMediaPlan } = useUpdateMediaPlan({
    mediaPlanId: data?.mediaPlanId,
  });

  // Keep localData in sync when modal opens with new data
  useEffect(() => {
    if (data) setLocalData(clone(data));
  }, [data]);

  const d = localData || data;

  const toggleSection = useCallback(
    (section: string) => {
      setEditSections((prev) => {
        const next = { ...prev };
        if (next[section]) {
          // cancel — clear draft
          delete next[section];
          setDrafts((dd) => {
            const nd = { ...dd };
            delete nd[section];
            return nd;
          });
        } else {
          // start editing — clone current data as draft
          next[section] = true;
          setDrafts((dd) => ({ ...dd, [section]: clone(d?.[section]) }));
        }
        return next;
      });
    },
    [d]
  );

  const updateDraft = useCallback(
    (section: string, value: any) => {
      setDrafts((dd) => ({ ...dd, [section]: value }));
    },
    []
  );

  const hasEdits = Object.keys(editSections).length > 0;

  const handleSaveAll = useCallback(async () => {
    if (!d?.mediaPlanId) return;
    setIsSaving(true);
    try {
      // Build payload from all active drafts
      const payload: Record<string, any> = {};
      for (const [section, value] of Object.entries(drafts)) {
        payload[section] = value;
      }

      await saveMediaPlan(payload);

      // Update local data with saved values
      setLocalData((prev: any) => ({ ...prev, ...payload, updatedAt: new Date().toISOString() }));

      // Clear all edit states
      setEditSections({});
      setDrafts({});

      queryClient.invalidateQueries({ queryKey: ["media-plans"] });
      toast.success("Media plan updated successfully");
    } catch (err: any) {
      console.error("Save error:", err);
      toast.error(err?.response?.data?.message || "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  }, [d?.mediaPlanId, drafts, saveMediaPlan, queryClient]);

  // Parse bigIdea if it's a JSON string
  const parsedBigIdea = useMemo(() => {
    if (!d?.bigIdea) return null;
    try {
      return typeof d.bigIdea === "string" ? JSON.parse(d.bigIdea) : d.bigIdea;
    } catch {
      return d.bigIdea;
    }
  }, [d?.bigIdea]);

  if (!open) return null;

  /** Helper: check if section is being edited */
  const isEd = (s: string) => !!editSections[s];
  /** Helper: get draft or data */
  const getDraft = (s: string) => drafts[s];

  return (
    <div className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm flex justify-center items-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl max-w-5xl w-[95%] lg:w-[75%] max-h-[90vh] overflow-y-auto no-scrollbar"
      >
        {/* ── Modal Header ── */}
        <div className="sticky top-0 z-10 bg-card flex justify-between items-center p-6 border-b">
          <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <FaBullseye className="text-primary" />
            Media Plan Details
          </h2>
          <div className="flex items-center gap-3">
            {hasEdits && (
              <button
                onClick={handleSaveAll}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50 text-sm font-medium"
              >
                {isSaving ? (
                  <FiLoader className="animate-spin" size={16} />
                ) : (
                  <FaSave size={14} />
                )}
                {isSaving ? "Saving…" : "Save Changes"}
              </button>
            )}
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-red-500 transition"
            >
              <FaTimes size={22} />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="p-6 space-y-6">
          {/* ── HEADER CARD (title + executive summary) ── */}
          <EditableSectionCard
            title="Overview"
            icon={<FaBullhorn className="text-primary" />}
            isEditing={isEd("header")}
            onToggleEdit={() => {
              if (!isEd("header")) {
                setEditSections((p) => ({ ...p, header: true }));
                setDrafts((p) => ({
                  ...p,
                  title: d?.title || "",
                  executiveSummary: d?.executiveSummary || "",
                }));
              } else {
                setEditSections((p) => {
                  const n = { ...p };
                  delete n.header;
                  return n;
                });
                setDrafts((p) => {
                  const n = { ...p };
                  delete n.title;
                  delete n.executiveSummary;
                  return n;
                });
              }
            }}
            editChildren={
              <div className="space-y-3">
                <TextInput
                  label="Title"
                  value={drafts.title ?? d?.title ?? ""}
                  onChange={(v) => updateDraft("title", v)}
                />
                <TextArea
                  label="Executive Summary"
                  value={drafts.executiveSummary ?? d?.executiveSummary ?? ""}
                  onChange={(v) => updateDraft("executiveSummary", v)}
                  rows={4}
                />
              </div>
            }
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold">{d?.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {d?.executiveSummary}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {d?.currentVersion > 1 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                    <FaCheckCircle className="text-blue-500 text-[10px]" />
                    v{d.currentVersion}
                  </span>
                )}
                {d?.adminApprovalStatus === "pending" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                    Pending
                  </span>
                ) : d?.adminApprovalStatus === "approved" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                    Approved
                  </span>
                ) : null}
              </div>
            </div>
          </EditableSectionCard>

          {/* CAMPAIGN META GRID (read-only) */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-xs font-medium text-primary flex items-center gap-1">
                <FaFlagCheckered className="text-blue-600" /> Campaign
              </span>
              <p className="text-muted-foreground mt-0.5">{d?.campaignName}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-primary flex items-center gap-1">
                <FaBullseye className="text-red-600" /> Type
              </span>
              <p className="capitalize text-muted-foreground mt-0.5">
                {d?.campaignType?.replace(/_/g, " ")}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-primary flex items-center gap-1">
                <FaMoneyBillWave className="text-green-600" /> Budget
              </span>
              <p className="text-muted-foreground mt-0.5">
                ₦{Number(d?.budget).toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-primary flex items-center gap-1">
                <FaUser className="text-purple-600" /> User
              </span>
              <p className="text-muted-foreground mt-0.5">{d?.userEmail}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-primary flex items-center gap-1">
                <FaCalendarAlt className="text-orange-600" /> Created
              </span>
              <p className="text-muted-foreground mt-0.5">
                {new Date(d?.createdAt).toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-primary flex items-center gap-1">
                <FaCalendarAlt className="text-teal-600" /> Updated
              </span>
              <p className="text-muted-foreground mt-0.5">
                {new Date(d?.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>

          {/* ── OBJECTIVES ── */}
          {(d?.objectives?.length > 0 || isEd("objectives")) && (
            <EditableSectionCard
              title="Campaign Objectives"
              icon={<FaFlag className="text-primary" />}
              isEditing={isEd("objectives")}
              onToggleEdit={() => toggleSection("objectives")}
              editChildren={
                <ObjectivesEditor
                  items={getDraft("objectives") || []}
                  onChange={(v) => updateDraft("objectives", v)}
                />
              }
            >
              {d?.objectives?.map((o: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <InfoRow label="Metric" value={o?.metric} />
                  <InfoRow label="Objective" value={o?.objective} />
                  <InfoRow label="Description" value={o?.description} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── AUDIENCE INSIGHTS ── */}
          {(d?.audienceInsights?.length > 0 || isEd("audienceInsights")) && (
            <EditableSectionCard
              title="Audience Insights"
              icon={<FaUsers className="text-primary" />}
              isEditing={isEd("audienceInsights")}
              onToggleEdit={() => toggleSection("audienceInsights")}
              editChildren={
                <AudienceEditor
                  items={getDraft("audienceInsights") || []}
                  onChange={(v) => updateDraft("audienceInsights", v)}
                />
              }
            >
              {d?.audienceInsights?.map((a: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <h4 className="font-semibold text-sm text-foreground">{a?.persona}</h4>
                  <ListGroup label="Behaviors" items={a?.behaviors} />
                  <ListGroup label="Pain Points" items={a?.painPoints} />
                  <ListGroup label="Motivations" items={a?.motivations} />
                  <InfoRow label="Age Range" value={a?.demographics?.ageRange} />
                  <InfoRow label="Location" value={a?.demographics?.location} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── MESSAGING & BIG IDEA ── */}
          <EditableSectionCard
            title="Messaging Strategy"
            icon={<FaLightbulb className="text-primary" />}
            isEditing={isEd("messaging")}
            onToggleEdit={() => {
              if (!isEd("messaging")) {
                setEditSections((p) => ({ ...p, messaging: true }));
                setDrafts((p) => ({
                  ...p,
                  keyMessaging: d?.keyMessaging || "",
                  bigIdea: typeof parsedBigIdea === "object" && parsedBigIdea
                    ? clone(parsedBigIdea)
                    : d?.bigIdea || "",
                }));
              } else {
                setEditSections((p) => {
                  const n = { ...p };
                  delete n.messaging;
                  return n;
                });
                setDrafts((p) => {
                  const n = { ...p };
                  delete n.keyMessaging;
                  delete n.bigIdea;
                  return n;
                });
              }
            }}
            editChildren={
              <MessagingEditor
                keyMessaging={drafts.keyMessaging ?? ""}
                bigIdea={drafts.bigIdea}
                onKeyMessagingChange={(v) => updateDraft("keyMessaging", v)}
                onBigIdeaChange={(v) => updateDraft("bigIdea", v)}
              />
            }
          >
            <InfoRow label="Key Messaging" value={d?.keyMessaging} />
            {parsedBigIdea && typeof parsedBigIdea === "object" ? (
              <div className="mt-3 space-y-1">
                <h4 className="font-semibold text-sm">Big Idea</h4>
                <InfoRow label="Campaign Name" value={parsedBigIdea?.campaignName} />
                <InfoRow label="Tagline" value={parsedBigIdea?.tagline} />
                <InfoRow label="Concept" value={parsedBigIdea?.concept} />
                <InfoRow label="Rationale" value={parsedBigIdea?.rationale} />
                <ListGroup label="Proof Points" items={parsedBigIdea?.proofPoints} />
                <InfoRow label="Tone of Voice" value={parsedBigIdea?.toneOfVoice} />
                <InfoRow label="Visual Direction" value={parsedBigIdea?.visualDirection} />
              </div>
            ) : (
              <InfoRow label="Big Idea" value={d?.bigIdea} />
            )}
          </EditableSectionCard>

          {/* ── CHANNEL STRATEGY ── */}
          {(d?.channelStrategy?.length > 0 || isEd("channelStrategy")) && (
            <EditableSectionCard
              title="Channel Strategy"
              icon={<FaChartLine className="text-primary" />}
              isEditing={isEd("channelStrategy")}
              onToggleEdit={() => toggleSection("channelStrategy")}
              editChildren={
                <ChannelStrategyEditor
                  items={getDraft("channelStrategy") || []}
                  onChange={(v) => updateDraft("channelStrategy", v)}
                />
              }
            >
              {d?.channelStrategy?.map((c: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <h4 className="font-semibold text-sm text-foreground">{c?.channel}</h4>
                  <ListGroup label="Tactics" items={c?.tactics} />
                  <InfoRow label="Rationale" value={c?.rationale} />
                  <InfoRow label="Budget Percentage" value={c?.percentage ? `${c.percentage}%` : undefined} />
                  <InfoRow label="Expected Reach" value={c?.expectedReach} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── EXECUTION TIMELINE ── */}
          {(d?.executionTimeline?.length > 0 || isEd("executionTimeline")) && (
            <EditableSectionCard
              title="Execution Timeline"
              icon={<FaCalendarAlt className="text-primary" />}
              isEditing={isEd("executionTimeline")}
              onToggleEdit={() => toggleSection("executionTimeline")}
              editChildren={
                <TimelineEditor
                  items={getDraft("executionTimeline") || []}
                  onChange={(v) => updateDraft("executionTimeline", v)}
                />
              }
            >
              {d?.executionTimeline?.map((t: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <h4 className="font-semibold text-sm text-foreground">{t?.phase}</h4>
                  <InfoRow label="Duration" value={t?.duration} />
                  <ListGroup label="Activities" items={t?.activities} />
                  <ListGroup label="Milestones" items={t?.milestones} />
                  <ListGroup label="Deliverables" items={t?.deliverables} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── BUDGET ALLOCATION ── */}
          {(d?.budgetAllocation?.length > 0 || isEd("budgetAllocation")) && (
            <EditableSectionCard
              title="Budget Allocation"
              icon={<FaMoneyBillWave className="text-primary" />}
              isEditing={isEd("budgetAllocation")}
              onToggleEdit={() => toggleSection("budgetAllocation")}
              editChildren={
                <BudgetEditor
                  items={getDraft("budgetAllocation") || []}
                  onChange={(v) => updateDraft("budgetAllocation", v)}
                />
              }
            >
              {d?.budgetAllocation?.map((b: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <h4 className="font-semibold text-sm text-foreground">{b?.channel}</h4>
                  <InfoRow label="Amount" value={b?.amount ? `₦${Number(b.amount).toLocaleString()}` : undefined} />
                  <InfoRow label="Percentage" value={b?.percentage ? `${b.percentage}%` : undefined} />
                  <InfoRow label="Justification" value={b?.justification} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── CONTENT STRATEGY ── */}
          {(d?.contentStrategy?.length > 0 || isEd("contentStrategy")) && (
            <EditableSectionCard
              title="Content Strategy"
              icon={<FaBullhorn className="text-primary" />}
              isEditing={isEd("contentStrategy")}
              onToggleEdit={() => toggleSection("contentStrategy")}
              editChildren={
                <ContentStrategyEditor
                  items={getDraft("contentStrategy") || []}
                  onChange={(v) => updateDraft("contentStrategy", v)}
                />
              }
            >
              {d?.contentStrategy?.map((c: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <InfoRow label="Pillar" value={c?.pillar} />
                  <ListGroup label="Formats" items={c?.formats} />
                  <ListGroup label="Examples" items={c?.examples} />
                  <InfoRow label="Frequency" value={c?.frequency} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── INFLUENCER STRATEGY ── */}
          {(d?.influencerStrategy?.length > 0 || isEd("influencerStrategy")) && (
            <EditableSectionCard
              title="Influencer Strategy"
              icon={<FaUsers className="text-primary" />}
              isEditing={isEd("influencerStrategy")}
              onToggleEdit={() => toggleSection("influencerStrategy")}
              editChildren={
                <InfluencerEditor
                  items={getDraft("influencerStrategy") || []}
                  onChange={(v) => updateDraft("influencerStrategy", v)}
                />
              }
            >
              {d?.influencerStrategy?.map((iS: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <InfoRow label="Tier" value={iS?.tier} />
                  <InfoRow label="Count" value={iS?.count} />
                  <InfoRow label="Budget" value={iS?.budget ? `₦${Number(iS.budget).toLocaleString()}` : undefined} />
                  <ListGroup label="Niches" items={iS?.niches} />
                  <ListGroup label="Content Types" items={iS?.contentTypes} />
                  <InfoRow label="Target Followers" value={iS?.targetFollowers} />
                  <InfoRow label="Expected Engagement" value={iS?.expectedEngagement} />
                  <ListGroup label="Recommended Profiles" items={iS?.recommendedProfiles} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── KPIs ── */}
          {(d?.kpis?.length > 0 || isEd("kpis")) && (
            <EditableSectionCard
              title="Key Performance Indicators (KPIs)"
              icon={<FaChartLine className="text-primary" />}
              isEditing={isEd("kpis")}
              onToggleEdit={() => toggleSection("kpis")}
              editChildren={
                <KPIsEditor
                  items={getDraft("kpis") || []}
                  onChange={(v) => updateDraft("kpis", v)}
                />
              }
            >
              {d?.kpis?.map((k: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <InfoRow label="Metric" value={k?.metric} />
                  <InfoRow label="Target" value={k?.target} />
                  <InfoRow label="Channel" value={k?.channel} />
                  <InfoRow label="Measurement" value={k?.measurement} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── MEASUREMENT PLAN ── */}
          {(d?.measurementPlan?.length > 0 || isEd("measurementPlan")) && (
            <EditableSectionCard
              title="Measurement Plan"
              icon={<FaClipboardList className="text-primary" />}
              isEditing={isEd("measurementPlan")}
              onToggleEdit={() => toggleSection("measurementPlan")}
              editChildren={
                <MeasurementEditor
                  items={getDraft("measurementPlan") || []}
                  onChange={(v) => updateDraft("measurementPlan", v)}
                />
              }
            >
              {d?.measurementPlan?.map((m: any, i: number) => (
                <div key={i} className="border-b last:border-0 py-3">
                  <InfoRow label="Tool" value={m?.tool} />
                  <ListGroup label="Metrics" items={m?.metrics} />
                  <InfoRow label="Frequency" value={m?.frequency} />
                  <InfoRow label="Reporting Schedule" value={m?.reportingSchedule} />
                </div>
              ))}
            </EditableSectionCard>
          )}

          {/* ── RECOMMENDATIONS ── */}
          {(d?.recommendations || isEd("recommendations")) && (
            <EditableSectionCard
              title="Recommendations"
              icon={<FaLightbulb className="text-primary" />}
              isEditing={isEd("recommendations")}
              onToggleEdit={() => toggleSection("recommendations")}
              editChildren={
                <TextArea
                  label="Recommendations"
                  value={getDraft("recommendations") ?? ""}
                  onChange={(v) => updateDraft("recommendations", v)}
                  rows={5}
                />
              }
            >
              <p className="text-sm text-muted-foreground leading-relaxed">
                {d?.recommendations}
              </p>
            </EditableSectionCard>
          )}
        </div>

        {/* ── Footer with Action Buttons ── */}
        <div className="sticky bottom-0 bg-card p-6 border-t">
          {d?.adminApprovalStatus === "pending" ? (
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-muted text-foreground rounded-lg hover:bg-accent transition order-last sm:order-first"
              >
                Close
              </button>

              <div className="flex flex-col sm:flex-row gap-3">
                {hasEdits && (
                  <button
                    onClick={handleSaveAll}
                    disabled={isSaving}
                    className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    {isSaving ? <FiLoader className="animate-spin" size={16} /> : <FaSave size={14} />}
                    {isSaving ? "Saving…" : "Save Edits"}
                  </button>
                )}

                <button
                  onClick={() => {
                    if (onReject) onReject(d);
                    onClose();
                  }}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Reject Plan
                </button>

                <button
                  onClick={() => {
                    if (onReprompt) onReprompt(d);
                    onClose();
                  }}
                  className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
                >
                  Request Changes
                </button>

                <button
                  onClick={() => {
                    if (onApprove) onApprove(d);
                    onClose();
                  }}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Approve Plan
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-between">
              {hasEdits && (
                <button
                  onClick={handleSaveAll}
                  disabled={isSaving}
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isSaving ? <FiLoader className="animate-spin" size={16} /> : <FaSave size={14} />}
                  {isSaving ? "Saving…" : "Save Edits"}
                </button>
              )}
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gradient-to-tr from-purple-950 via-fuchsia-900 to-purple-800 text-white rounded-lg hover:bg-black transition ml-auto"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION EDITORS
   ═══════════════════════════════════════════════════ */

/** Objectives: array of { objective, metric, description } */
function ObjectivesEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: string) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { objective: "", metric: "", description: "" }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((o, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <TextInput label="Objective" value={o.objective || ""} onChange={(v) => update(i, "objective", v)} />
          <TextInput label="Metric" value={o.metric || ""} onChange={(v) => update(i, "metric", v)} />
          <TextArea label="Description" value={o.description || ""} onChange={(v) => update(i, "description", v)} rows={2} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Objective" onClick={add} />
    </div>
  );
}

/** Audience Insights: array of { persona, demographics, painPoints, behaviors, motivations } */
function AudienceEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const updateDemographics = (idx: number, key: string, val: string) => {
    const next = clone(items);
    next[idx] = { ...next[idx], demographics: { ...next[idx].demographics, [key]: val } };
    onChange(next);
  };
  const add = () => onChange([...items, { persona: "", demographics: {}, painPoints: [], behaviors: [], motivations: [] }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((a, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <TextInput label="Persona" value={a.persona || ""} onChange={(v) => update(i, "persona", v)} />
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Age Range" value={a.demographics?.ageRange || ""} onChange={(v) => updateDemographics(i, "ageRange", v)} />
            <TextInput label="Location" value={a.demographics?.location || ""} onChange={(v) => updateDemographics(i, "location", v)} />
          </div>
          <EditableStringList label="Pain Points" items={a.painPoints || []} onChange={(v) => update(i, "painPoints", v)} />
          <EditableStringList label="Behaviors" items={a.behaviors || []} onChange={(v) => update(i, "behaviors", v)} />
          <EditableStringList label="Motivations" items={a.motivations || []} onChange={(v) => update(i, "motivations", v)} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Persona" onClick={add} />
    </div>
  );
}

/** Messaging: keyMessaging + bigIdea (string or object) */
function MessagingEditor({
  keyMessaging,
  bigIdea,
  onKeyMessagingChange,
  onBigIdeaChange,
}: {
  keyMessaging: string;
  bigIdea: any;
  onKeyMessagingChange: (v: string) => void;
  onBigIdeaChange: (v: any) => void;
}) {
  const isObj = typeof bigIdea === "object" && bigIdea !== null;

  const updateBigIdea = (key: string, val: any) => {
    if (isObj) {
      onBigIdeaChange({ ...bigIdea, [key]: val });
    }
  };

  return (
    <div className="space-y-3">
      <TextArea label="Key Messaging" value={keyMessaging} onChange={onKeyMessagingChange} rows={3} />
      {isObj ? (
        <div className="space-y-3 border-t pt-3">
          <h4 className="font-semibold text-sm">Big Idea</h4>
          <TextInput label="Campaign Name" value={bigIdea.campaignName || ""} onChange={(v) => updateBigIdea("campaignName", v)} />
          <TextInput label="Tagline" value={bigIdea.tagline || ""} onChange={(v) => updateBigIdea("tagline", v)} />
          <TextArea label="Concept" value={bigIdea.concept || ""} onChange={(v) => updateBigIdea("concept", v)} rows={3} />
          <TextArea label="Rationale" value={bigIdea.rationale || ""} onChange={(v) => updateBigIdea("rationale", v)} rows={2} />
          <EditableStringList label="Proof Points" items={bigIdea.proofPoints || []} onChange={(v) => updateBigIdea("proofPoints", v)} />
          <TextInput label="Tone of Voice" value={bigIdea.toneOfVoice || ""} onChange={(v) => updateBigIdea("toneOfVoice", v)} />
          <TextArea label="Visual Direction" value={bigIdea.visualDirection || ""} onChange={(v) => updateBigIdea("visualDirection", v)} rows={2} />
        </div>
      ) : (
        <TextArea label="Big Idea" value={typeof bigIdea === "string" ? bigIdea : ""} onChange={onBigIdeaChange} rows={3} />
      )}
    </div>
  );
}

/** Channel Strategy: array of { channel, percentage, tactics, rationale, expectedReach } */
function ChannelStrategyEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { channel: "", percentage: 0, tactics: [], rationale: "", expectedReach: "" }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((c, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Channel" value={c.channel || ""} onChange={(v) => update(i, "channel", v)} />
            <NumberInput label="Percentage" value={c.percentage || 0} onChange={(v) => update(i, "percentage", v)} min={0} max={100} suffix="%" />
          </div>
          <EditableStringList label="Tactics" items={c.tactics || []} onChange={(v) => update(i, "tactics", v)} />
          <TextArea label="Rationale" value={c.rationale || ""} onChange={(v) => update(i, "rationale", v)} rows={2} />
          <TextInput label="Expected Reach" value={c.expectedReach || ""} onChange={(v) => update(i, "expectedReach", v)} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Channel" onClick={add} />
    </div>
  );
}

/** Execution Timeline: array of { phase, duration, activities, milestones, deliverables, budget } */
function TimelineEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { phase: "", duration: "", activities: [], milestones: [], deliverables: [], budget: "" }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((t, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Phase" value={t.phase || ""} onChange={(v) => update(i, "phase", v)} />
            <TextInput label="Duration" value={t.duration || ""} onChange={(v) => update(i, "duration", v)} />
          </div>
          <TextInput label="Budget" value={t.budget || ""} onChange={(v) => update(i, "budget", v)} />
          <EditableStringList label="Activities" items={t.activities || []} onChange={(v) => update(i, "activities", v)} />
          <EditableStringList label="Milestones" items={t.milestones || []} onChange={(v) => update(i, "milestones", v)} />
          <EditableStringList label="Deliverables" items={t.deliverables || []} onChange={(v) => update(i, "deliverables", v)} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Phase" onClick={add} />
    </div>
  );
}

/** Budget Allocation: array of { channel, percentage, amount, justification } */
function BudgetEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { channel: "", percentage: 0, amount: 0, justification: "" }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((b, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <TextInput label="Channel" value={b.channel || ""} onChange={(v) => update(i, "channel", v)} />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput label="Percentage" value={b.percentage || 0} onChange={(v) => update(i, "percentage", v)} min={0} max={100} suffix="%" />
            <NumberInput label="Amount" value={b.amount || 0} onChange={(v) => update(i, "amount", v)} min={0} suffix="₦" />
          </div>
          <TextArea label="Justification" value={b.justification || ""} onChange={(v) => update(i, "justification", v)} rows={2} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Budget Item" onClick={add} />
    </div>
  );
}

/** Content Strategy: array of { pillar, formats, examples, frequency, kpis } */
function ContentStrategyEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { pillar: "", formats: [], examples: [], frequency: "", kpis: [] }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((c, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <TextInput label="Pillar" value={c.pillar || ""} onChange={(v) => update(i, "pillar", v)} />
          <TextInput label="Frequency" value={c.frequency || ""} onChange={(v) => update(i, "frequency", v)} />
          <EditableStringList label="Formats" items={c.formats || []} onChange={(v) => update(i, "formats", v)} />
          <EditableStringList label="Examples" items={c.examples || []} onChange={(v) => update(i, "examples", v)} />
          <EditableStringList label="KPIs" items={c.kpis || []} onChange={(v) => update(i, "kpis", v)} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Content Pillar" onClick={add} />
    </div>
  );
}

/** Influencer Strategy: array of { tier, targetFollowers, count, niches, contentTypes, budget } */
function InfluencerEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { tier: "", targetFollowers: "", count: 0, niches: [], contentTypes: [], budget: 0 }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((inf, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Tier" value={inf.tier || ""} onChange={(v) => update(i, "tier", v)} />
            <TextInput label="Target Followers" value={inf.targetFollowers || ""} onChange={(v) => update(i, "targetFollowers", v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput label="Count" value={inf.count || 0} onChange={(v) => update(i, "count", v)} min={0} />
            <NumberInput label="Budget" value={inf.budget || 0} onChange={(v) => update(i, "budget", v)} min={0} suffix="₦" />
          </div>
          <EditableStringList label="Niches" items={inf.niches || []} onChange={(v) => update(i, "niches", v)} />
          <EditableStringList label="Content Types" items={inf.contentTypes || []} onChange={(v) => update(i, "contentTypes", v)} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Influencer Tier" onClick={add} />
    </div>
  );
}

/** KPIs: array of { metric, target, channel, measurement, category, baseline } */
function KPIsEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { metric: "", target: "", channel: "", measurement: "", category: "", baseline: "" }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((k, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Metric" value={k.metric || ""} onChange={(v) => update(i, "metric", v)} />
            <TextInput label="Target" value={k.target || ""} onChange={(v) => update(i, "target", v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Channel" value={k.channel || ""} onChange={(v) => update(i, "channel", v)} />
            <TextInput label="Measurement" value={k.measurement || ""} onChange={(v) => update(i, "measurement", v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Category" value={k.category || ""} onChange={(v) => update(i, "category", v)} />
            <TextInput label="Baseline" value={k.baseline || ""} onChange={(v) => update(i, "baseline", v)} />
          </div>
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add KPI" onClick={add} />
    </div>
  );
}

/** Measurement Plan: array of { tool, metrics, frequency, reportingSchedule, owner } */
function MeasurementEditor({
  items,
  onChange,
}: {
  items: any[];
  onChange: (v: any[]) => void;
}) {
  const update = (idx: number, key: string, val: any) => {
    const next = clone(items);
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };
  const add = () => onChange([...items, { tool: "", metrics: [], frequency: "", reportingSchedule: "", owner: "" }]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.map((m, i) => (
        <ArrayItemCard key={i} index={i} onRemove={() => remove(i)}>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Tool" value={m.tool || ""} onChange={(v) => update(i, "tool", v)} />
            <TextInput label="Frequency" value={m.frequency || ""} onChange={(v) => update(i, "frequency", v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Reporting Schedule" value={m.reportingSchedule || ""} onChange={(v) => update(i, "reportingSchedule", v)} />
            <TextInput label="Owner" value={m.owner || ""} onChange={(v) => update(i, "owner", v)} />
          </div>
          <EditableStringList label="Metrics" items={m.metrics || []} onChange={(v) => update(i, "metrics", v)} />
        </ArrayItemCard>
      ))}
      <AddItemButton label="Add Measurement Tool" onClick={add} />
    </div>
  );
}

export default MediaPlanDetailsModal;
