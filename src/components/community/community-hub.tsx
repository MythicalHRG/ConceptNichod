"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { getCommunityDataAction, createStudyGroupAction, joinStudyGroupAction, createCommunityPostAction, markAnswerHelpfulAction, setAccountabilityProfileAction } from "@/app/actions/community";

type CommunityData = { groups: any[]; publicGroups: any[]; groupPosts: any[]; resources: any[]; questions: any[]; accountabilityProfile: any; accountabilityProfiles: any[] };
const empty: CommunityData = { groups: [], publicGroups: [], groupPosts: [], resources: [], questions: [], accountabilityProfile: null, accountabilityProfiles: [] };

export function CommunityHub() {
  const { toast } = useToast();
  const [data, setData] = useState<CommunityData>(empty);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [group, setGroup] = useState({ name: "", description: "", subject: "", schedule: "" });
  const [question, setQuestion] = useState({ title: "", body: "" });
  const [resource, setResource] = useState({ title: "", body: "", url: "" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [accountability, setAccountability] = useState({ enabled: false, weeklyGoal: "", schedule: "" });

  const refresh = useCallback(async () => {
    const next = await getCommunityDataAction() as CommunityData;
    setData(next);
    if (next.accountabilityProfile) setAccountability(next.accountabilityProfile);
  }, []);
  useEffect(() => { void refresh().catch((e) => setError(e instanceof Error ? e.message : "Could not load community.")).finally(() => setLoading(false)); }, [refresh]);
  const run = async (task: () => Promise<void>) => {
    if (busy) return;
    setBusy(true); setError("");
    try { await task(); } catch (e) { const message = e instanceof Error ? e.message : "Action failed."; setError(message); toast({ title: "Could not complete action", description: message, variant: "destructive" }); }
    finally { setBusy(false); }
  };
  if (loading) return <div className="p-8 text-sm text-muted-foreground">Loading community…</div>;

  return <div className="mx-auto w-full max-w-6xl space-y-6 pb-12">
    <header><h1 className="text-3xl font-bold">Learning Community</h1><p className="text-muted-foreground">Ask questions, share study resources, and find a study group.</p></header>
    {error && <p role="alert" className="rounded-md border border-destructive/40 p-3 text-sm text-destructive">{error}</p>}
    <Tabs defaultValue="questions" className="w-full">
      <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4"><TabsTrigger value="questions">Q&amp;A</TabsTrigger><TabsTrigger value="groups">Study groups</TabsTrigger><TabsTrigger value="resources">Resources</TabsTrigger><TabsTrigger value="accountability">Goals</TabsTrigger></TabsList>
      <TabsContent value="questions" className="space-y-4">
        <Card><CardHeader><CardTitle>Ask the community</CardTitle><CardDescription>Questions are visible to signed-in students.</CardDescription></CardHeader><CardContent className="space-y-3"><Input placeholder="Question title" maxLength={180} value={question.title} onChange={e => setQuestion({ ...question, title: e.target.value })}/><Textarea placeholder="Add context" maxLength={5000} value={question.body} onChange={e => setQuestion({ ...question, body: e.target.value })}/><Button disabled={busy || !question.title.trim() || !question.body.trim()} onClick={() => void run(async () => { await createCommunityPostAction({ kind: "question", ...question }); setQuestion({ title: "", body: "" }); await refresh(); })}>Post question</Button></CardContent></Card>
        {data.questions.map(q => <Card key={q.id}><CardHeader><CardDescription>@{q.author.username}</CardDescription><CardTitle>{q.title}</CardTitle></CardHeader><CardContent className="space-y-3"><p className="whitespace-pre-wrap text-sm">{q.body}</p>{(q.answers || []).map((a: any) => <div key={a.id} className="rounded-md bg-muted p-3"><p className="mb-1 text-xs text-muted-foreground">@{a.author.username}</p><p className="whitespace-pre-wrap text-sm">{a.body}</p><Button size="sm" variant="ghost" onClick={() => void run(async () => { await markAnswerHelpfulAction(a.id); await refresh(); })}>Helpful · {a.helpfulCount}</Button></div>)}<Textarea placeholder="Write an answer" value={answers[q.id] || ""} onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}/><Button size="sm" disabled={busy || !answers[q.id]?.trim()} onClick={() => void run(async () => { await createCommunityPostAction({ kind: "answer", title: `Answer: ${q.title}`, body: answers[q.id], parentId: q.id }); setAnswers({ ...answers, [q.id]: "" }); await refresh(); })}>Answer</Button></CardContent></Card>)}
        {data.questions.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No questions yet.</p>}
      </TabsContent>
      <TabsContent value="groups" className="space-y-4">
        <Card><CardHeader><CardTitle>Create a study group</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><Input placeholder="Group name" maxLength={100} value={group.name} onChange={e => setGroup({ ...group, name: e.target.value })}/><Input placeholder="Subject" maxLength={80} value={group.subject} onChange={e => setGroup({ ...group, subject: e.target.value })}/><Input placeholder="Description" maxLength={1000} value={group.description} onChange={e => setGroup({ ...group, description: e.target.value })}/><Input placeholder="Optional schedule" maxLength={160} value={group.schedule} onChange={e => setGroup({ ...group, schedule: e.target.value })}/><Button className="sm:col-span-2 sm:justify-self-start" disabled={busy || !group.name.trim() || !group.subject.trim() || !group.description.trim()} onClick={() => void run(async () => { await createStudyGroupAction(group); setGroup({ name: "", description: "", subject: "", schedule: "" }); await refresh(); })}>Create group</Button></CardContent></Card>
        <div className="grid gap-4 md:grid-cols-2"><section className="space-y-3"><h2 className="font-semibold">Your groups</h2>{data.groups.map(g => <Card key={g.id}><CardContent className="space-y-1 p-4"><p className="font-semibold">{g.name}</p><p className="text-sm text-muted-foreground">{g.subject} · {g.memberCount} members</p><p className="text-sm">{g.description}</p></CardContent></Card>)}</section><section className="space-y-3"><h2 className="font-semibold">Discover groups</h2>{data.publicGroups.map(g => <Card key={g.id}><CardContent className="flex items-center justify-between gap-3 p-4"><div><p className="font-semibold">{g.name}</p><p className="text-xs text-muted-foreground">{g.subject} · {g.memberCount} members</p></div><Button size="sm" variant="outline" disabled={busy} onClick={() => void run(async () => { await joinStudyGroupAction(g.id); await refresh(); })}>Join</Button></CardContent></Card>)}</section></div>
      </TabsContent>
      <TabsContent value="resources" className="space-y-4"><Card><CardHeader><CardTitle>Share a study resource</CardTitle><CardDescription>Share only material you have permission to distribute.</CardDescription></CardHeader><CardContent className="space-y-3"><Input placeholder="Title" maxLength={180} value={resource.title} onChange={e => setResource({ ...resource, title: e.target.value })}/><Textarea placeholder="Description or notes" maxLength={5000} value={resource.body} onChange={e => setResource({ ...resource, body: e.target.value })}/><Input placeholder="Optional https:// link" maxLength={2000} value={resource.url} onChange={e => setResource({ ...resource, url: e.target.value })}/><Button disabled={busy || !resource.title.trim() || !resource.body.trim()} onClick={() => void run(async () => { await createCommunityPostAction({ kind: "resource", ...resource }); setResource({ title: "", body: "", url: "" }); await refresh(); })}>Share resource</Button></CardContent></Card>{data.resources.map(r => <Card key={r.id}><CardHeader><CardDescription>@{r.author.username}</CardDescription><CardTitle>{r.title}</CardTitle></CardHeader><CardContent className="space-y-2"><p className="whitespace-pre-wrap text-sm">{r.body}</p>{r.url && <a className="break-all text-sm text-primary underline" href={r.url} target="_blank" rel="noopener noreferrer">Open resource</a>}</CardContent></Card>)}</TabsContent>
      <TabsContent value="accountability" className="space-y-4"><Card><CardHeader><CardTitle>Accountability partner matching</CardTitle><CardDescription>Matching is opt-in. Your goal and schedule are shared only when enabled.</CardDescription></CardHeader><CardContent className="space-y-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={accountability.enabled} onChange={e => setAccountability({ ...accountability, enabled: e.target.checked })}/>Enable partner matching</label><Input placeholder="Weekly study goal" maxLength={240} value={accountability.weeklyGoal} onChange={e => setAccountability({ ...accountability, weeklyGoal: e.target.value })}/><Input placeholder="Available schedule" maxLength={160} value={accountability.schedule} onChange={e => setAccountability({ ...accountability, schedule: e.target.value })}/><Button disabled={busy || !accountability.weeklyGoal.trim() || !accountability.schedule.trim()} onClick={() => void run(async () => { await setAccountabilityProfileAction(accountability); await refresh(); })}>Save preferences</Button></CardContent></Card>{data.accountabilityProfiles.map(p => <Card key={p.username}><CardContent className="p-4"><p className="font-semibold">{p.fullName || p.username} · @{p.username}</p><p className="text-sm">{p.weeklyGoal}</p><p className="text-xs text-muted-foreground">{p.schedule}</p></CardContent></Card>)}</TabsContent>
    </Tabs>
  </div>;
}
