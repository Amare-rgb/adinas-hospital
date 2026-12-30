"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Loader2,
  MessageSquare,
  Pill,
  Send,
  UserRound,
} from "lucide-react";
import { api } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageProvider";

type TabKey = "overview" | "appointments" | "records" | "prescriptions" | "messages";

const unwrap = (response: any) => {
  if (!response) return null;
  if (response.data !== undefined) return response.data;
  return response;
};

const toArray = (value: any): any[] => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.appointments)) return value.appointments;
  return [];
};

const formatDate = (value?: string | Date | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

const statusClass = (status?: string) => {
  const normalized = (status || "").toUpperCase();
  if (["CONFIRMED", "COMPLETED", "ACTIVE"].includes(normalized)) return "clinical-badge clinical-badge-success";
  if (["PENDING", "CHECKED_IN", "IN_PROGRESS"].includes(normalized)) return "clinical-badge clinical-badge-warning";
  if (["CANCELLED", "NO_SHOW"].includes(normalized)) return "clinical-badge clinical-badge-danger";
  return "clinical-badge";
};

export default function PatientPortalPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [records, setRecords] = useState<{ notes: any[]; admissions: any[] }>({ notes: [], admissions: [] });
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageSubject, setMessageSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [messageState, setMessageState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const user = useMemo(() => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const loadPortal = async () => {
    setLoading(true);
    setError(false);
    try {
      const [profileRes, appointmentsRes, recordsRes, prescriptionsRes, messagesRes] = await Promise.all([
        api.getPatientProfile(true),
        api.getAppointments({}, true),
        api.getPatientRecords(true),
        api.getPatientPrescriptions(true),
        api.getPatientMessages(true),
      ]);

      const profileData = unwrap(profileRes);
      setProfile(profileData?.patient || null);
      setAppointments(toArray(unwrap(appointmentsRes)));

      const recordsData = unwrap(recordsRes);
      setRecords({
        notes: Array.isArray(recordsData?.notes) ? recordsData.notes : [],
        admissions: Array.isArray(recordsData?.admissions) ? recordsData.admissions : [],
      });

      setPrescriptions(toArray(unwrap(prescriptionsRes)));
      setMessages(toArray(unwrap(messagesRes)));
    } catch (err) {
      console.error("Patient portal load error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/login");
      return;
    }
    loadPortal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const upcomingAppointments = appointments
    .filter((appointment) => {
      const status = (appointment.status || "").toUpperCase();
      const date = new Date(`${appointment.date}T${appointment.time || "00:00"}`);
      return !["CANCELLED", "COMPLETED", "NO_SHOW"].includes(status) && date >= new Date();
    })
    .sort((a, b) => new Date(`${a.date}T${a.time || "00:00"}`).getTime() - new Date(`${b.date}T${b.time || "00:00"}`).getTime());

  const pastAppointments = appointments
    .filter((appointment) => {
      const status = (appointment.status || "").toUpperCase();
      const date = new Date(`${appointment.date}T${appointment.time || "00:00"}`);
      return ["CANCELLED", "COMPLETED", "NO_SHOW"].includes(status) || date < new Date();
    })
    .sort((a, b) => new Date(`${b.date}T${b.time || "00:00"}`).getTime() - new Date(`${a.date}T${a.time || "00:00"}`).getTime());

  const handleCancel = async (id: string) => {
    if (!window.confirm(t("patient.cancel_confirm"))) return;
    try {
      await api.cancelAppointment(id, true);
      await loadPortal();
    } catch (err) {
      console.error("Cancel appointment error:", err);
    }
  };

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (messageBody.trim().length < 10) return;
    setMessageState("sending");
    try {
      await api.sendPatientMessage(
        {
          subject: messageSubject || undefined,
          content: messageBody,
        },
        true,
      );
      setMessageState("sent");
      setMessageSubject("");
      setMessageBody("");
      await loadPortal();
      setTimeout(() => setMessageState("idle"), 4000);
    } catch (err) {
      console.error("Send message error:", err);
      setMessageState("error");
    }
  };

  const tabs: { key: TabKey; label: string; icon: any }[] = [
    { key: "overview", label: t("patient.tab_overview"), icon: UserRound },
    { key: "appointments", label: t("patient.tab_appointments"), icon: CalendarDays },
    { key: "records", label: t("patient.tab_records"), icon: FileText },
    { key: "prescriptions", label: t("patient.tab_prescriptions"), icon: Pill },
    { key: "messages", label: t("patient.tab_messages"), icon: MessageSquare },
  ];

  if (loading) {
    return (
      <div className="clinical-surface flex min-h-[60vh] items-center justify-center">
        <div className="clinical-card flex items-center gap-3 p-6">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">{t("patient.loading")}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="clinical-surface flex min-h-[60vh] items-center justify-center px-4">
        <div className="clinical-card max-w-md p-8 text-center">
          <p className="text-sm text-muted-foreground">{t("patient.error")}</p>
          <button onClick={loadPortal} className="clinical-btn clinical-btn-primary mt-4">
            {t("patient.retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="clinical-surface min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="clinical-badge clinical-badge-info mb-3">
              <ClipboardList className="h-3.5 w-3.5" />
              {t("patient.title")}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("patient.welcome")}, {user?.firstName || user?.name || profile?.user?.firstName || "Patient"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">{t("patient.subtitle")}</p>
          </div>
          <Link href="/appointments/hospital" className="clinical-btn clinical-btn-primary w-fit">
            <CalendarDays className="h-4 w-4" />
            {t("patient.book_appointment")}
          </Link>
        </div>

        {!profile && (
          <div className="clinical-card mb-6 border-warning bg-warning-soft p-4 text-sm text-foreground">
            {t("patient.no_patient")}
          </div>
        )}

        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`clinical-btn whitespace-nowrap ${active ? "clinical-btn-primary" : "clinical-btn-ghost"}`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "overview" && (
          <div className="grid gap-4 md:grid-cols-4">
            <div className="clinical-kpi">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("patient.tab_appointments")}</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{appointments.length}</p>
            </div>
            <div className="clinical-kpi">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("patient.upcoming")}</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{upcomingAppointments.length}</p>
            </div>
            <div className="clinical-kpi">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("patient.tab_records")}</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{records.notes.length + records.admissions.length}</p>
            </div>
            <div className="clinical-kpi">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("patient.tab_prescriptions")}</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{prescriptions.length}</p>
            </div>
          </div>
        )}

        {activeTab === "appointments" && (
          <div className="space-y-6">
            <section>
              <h2 className="mb-3 text-lg font-semibold text-foreground">{t("patient.upcoming")}</h2>
              <AppointmentList appointments={upcomingAppointments} onCancel={handleCancel} empty={t("patient.no_appointments")} />
            </section>
            <section>
              <h2 className="mb-3 text-lg font-semibold text-foreground">{t("patient.past")}</h2>
              <AppointmentList appointments={pastAppointments} onCancel={handleCancel} empty={t("patient.no_appointments")} />
            </section>
          </div>
        )}

        {activeTab === "records" && (
          <div className="space-y-4">
            {records.notes.length === 0 && records.admissions.length === 0 ? (
              <div className="clinical-card p-8 text-center text-sm text-muted-foreground">{t("patient.no_records")}</div>
            ) : (
              <>
                {records.notes.map((note) => (
                  <article key={note.id} className="clinical-card p-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="clinical-badge clinical-badge-info mb-2">{t("patient.record_note")}</p>
                        <h3 className="text-base font-semibold text-foreground">{note.title}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {t("patient.doctor")}: {note.doctor ? `${note.doctor.firstName || ""} ${note.doctor.lastName || ""}`.trim() : "—"} • {formatDate(note.createdAt)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{note.content}</p>
                  </article>
                ))}
                {records.admissions.map((admission) => (
                  <article key={admission.id} className="clinical-card p-5">
                    <p className="clinical-badge clinical-badge-warning mb-2">{t("patient.admission")}</p>
                    <h3 className="text-base font-semibold text-foreground">{admission.reason}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(admission.admittedAt)} • {admission.status}
                    </p>
                    {admission.diagnosis && <p className="mt-3 text-sm text-muted-foreground">{admission.diagnosis}</p>}
                    {admission.notes && <p className="mt-2 text-sm text-muted-foreground">{admission.notes}</p>}
                  </article>
                ))}
              </>
            )}
          </div>
        )}

        {activeTab === "prescriptions" && (
          <div className="space-y-4">
            {prescriptions.length === 0 ? (
              <div className="clinical-card p-8 text-center text-sm text-muted-foreground">{t("patient.no_prescriptions")}</div>
            ) : (
              prescriptions.map((prescription) => (
                <article key={prescription.id} className="clinical-card p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{prescription.medication}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t("patient.doctor")}: {prescription.doctor ? `${prescription.doctor.firstName || ""} ${prescription.doctor.lastName || ""}`.trim() : "—"} • {t("patient.prescribed_on")} {formatDate(prescription.prescribedAt)}
                      </p>
                    </div>
                    <span className={statusClass(prescription.status)}>{prescription.status}</span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><p className="text-xs text-muted-foreground">{t("patient.dosage")}</p><p className="font-medium text-foreground">{prescription.dosage}</p></div>
                    <div><p className="text-xs text-muted-foreground">{t("patient.frequency")}</p><p className="font-medium text-foreground">{prescription.frequency}</p></div>
                    <div><p className="text-xs text-muted-foreground">{t("patient.duration")}</p><p className="font-medium text-foreground">{prescription.duration}</p></div>
                    <div><p className="text-xs text-muted-foreground">{t("patient.instructions")}</p><p className="font-medium text-foreground">{prescription.instructions || "—"}</p></div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {activeTab === "messages" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">{t("patient.tab_messages")}</h2>
              {messages.length === 0 ? (
                <div className="clinical-card p-8 text-center text-sm text-muted-foreground">{t("patient.no_messages")}</div>
              ) : (
                messages.map((message) => {
                  const isOutgoing = message.senderId === user?.id || message.sender?.id === user?.id;
                  const senderName = message.sender
                    ? `${message.sender.firstName || ""} ${message.sender.lastName || ""}`.trim() || message.sender.email
                    : "—";
                  const recipientName = message.recipient
                    ? `${message.recipient.firstName || ""} ${message.recipient.lastName || ""}`.trim() || message.recipient.email
                    : "—";
                  return (
                    <article key={message.id} className={`clinical-card p-5 ${isOutgoing ? "border-primary" : ""}`}>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{message.subject || t("patient.tab_messages")}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {isOutgoing ? `To ${recipientName}` : `From ${senderName}`} • {formatDate(message.createdAt)}
                          </p>
                        </div>
                        {!message.isRead && !isOutgoing && <span className="clinical-badge clinical-badge-info">New</span>}
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">{message.content}</p>
                    </article>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} className="clinical-card h-fit p-6">
              <h2 className="text-lg font-semibold text-foreground">{t("patient.send_message")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("patient.subtitle")}</p>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">{t("patient.message_subject")}</label>
                  <input
                    value={messageSubject}
                    onChange={(event) => setMessageSubject(event.target.value)}
                    className="clinical-input"
                    placeholder={t("patient.message_subject")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">{t("patient.tab_messages")}</label>
                  <textarea
                    value={messageBody}
                    onChange={(event) => setMessageBody(event.target.value)}
                    rows={6}
                    minLength={10}
                    required
                    className="clinical-input"
                    placeholder={t("patient.message_placeholder")}
                  />
                </div>
                {messageState === "sent" && <p className="text-sm text-success">{t("patient.message_sent")}</p>}
                {messageState === "error" && <p className="text-sm text-danger">{t("patient.message_error")}</p>}
                <button type="submit" disabled={messageState === "sending"} className="clinical-btn clinical-btn-primary w-full">
                  {messageState === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {t("patient.send_message")}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function AppointmentList({ appointments, onCancel, empty }: { appointments: any[]; onCancel: (id: string) => void; empty: string }) {
  const { t } = useLanguage();
  if (appointments.length === 0) {
    return <div className="clinical-card p-8 text-center text-sm text-muted-foreground">{empty}</div>;
  }

  return (
    <div className="clinical-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="clinical-table min-w-[760px]">
          <thead>
            <tr>
              <th>{t("patient.date")}</th>
              <th>{t("patient.time")}</th>
              <th>{t("patient.reason")}</th>
              <th>{t("patient.doctor")}</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => {
              const doctorName = appointment.doctor?.user
                ? `${appointment.doctor.user.firstName || ""} ${appointment.doctor.user.lastName || ""}`.trim()
                : appointment.doctor?.name || "—";
              const canCancel = ["PENDING", "CONFIRMED"].includes((appointment.status || "").toUpperCase());
              return (
                <tr key={appointment.id}>
                  <td className="font-medium text-foreground">{formatDate(appointment.date)}</td>
                  <td>{appointment.time || "—"}</td>
                  <td className="max-w-[240px] truncate text-muted-foreground">{appointment.reason || appointment.service?.name || "—"}</td>
                  <td>{doctorName}</td>
                  <td><span className={statusClass(appointment.status)}>{appointment.status}</span></td>
                  <td className="text-right">
                    {canCancel && (
                      <button onClick={() => onCancel(appointment.id)} className="clinical-btn clinical-btn-ghost px-3 py-1.5 text-xs">
                        {t("patient.cancel")}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
