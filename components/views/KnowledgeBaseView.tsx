'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  FilePlus,
  Search,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import { KnowledgeDocument } from '@/lib/types';

const CATEGORIES: Array<'ALL' | KnowledgeDocument['category']> = [
  'ALL',
  'NICE Guidance',
  'AO Surgery Reference',
  'AAOS Guidance',
  'German DGU/AWMF Guidelines',
  'Hospital Clinical Protocols',
];

export default function KnowledgeBaseView() {
  const { knowledgeDocs, addKnowledgeDoc, language } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'ALL' | KnowledgeDocument['category']>('ALL');
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument>(knowledgeDocs[0]);
  const [ragQuery, setRagQuery] = useState('Displaced femoral neck fracture THA vs hemiarthroplasty criteria');
  const [ragResults, setRagResults] = useState<KnowledgeDocument[]>(knowledgeDocs.slice(0, 2));
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = knowledgeDocs.filter((d) => {
    const q = search.trim().toLowerCase();
    const matchesCat = category === 'ALL' || d.category === category;
    const matchesQ =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.summary.toLowerCase().includes(q) ||
      d.sourceOrg.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const runSimulatedRag = (e: React.FormEvent) => {
    e.preventDefault();
    const q = ragQuery.toLowerCase();
    const scored = knowledgeDocs.filter(
      (d) =>
        d.summary.toLowerCase().includes('arthroplasty') ||
        d.title.toLowerCase().includes('hip') ||
        d.keyPoints.some((k) => q.split(' ').some((w) => w.length > 3 && k.toLowerCase().includes(w)))
    );
    setRagResults((scored.length > 0 ? scored : knowledgeDocs).slice(0, 3));
  };

  const handleSimulatedUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) return;
    const newDoc: KnowledgeDocument = {
      id: `doc-custom-${Date.now()}`,
      title: uploadTitle.trim(),
      titleDe: uploadTitle.trim(),
      category: 'Hospital Clinical Protocols',
      version: 'Local Draft v1.0',
      publishedYear: '2026',
      reviewStatus: 'Local Draft Protocol',
      sourceOrg: 'Surgeon-Uploaded Protocol (Demo)',
      summary: 'Simulated locally uploaded institutional protocol added for demonstration RAG retrieval.',
      keyPoints: [
        'Local institutional review required prior to clinical deployment.',
        'Demonstrates custom hospital SOP indexing alongside international guidelines.',
      ],
    };
    addKnowledgeDoc(newDoc);
    setSelectedDoc(newDoc);
    setUploadTitle('');
    setUploadOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'knowledge_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'knowledge_subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(!uploadOpen)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1728] dark:bg-[#2563EB] text-white text-xs font-medium cursor-pointer self-start"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Simulate Protocol Upload</span>
        </button>
      </div>

      {uploadOpen && (
        <form
          onSubmit={handleSimulatedUpload}
          className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 text-xs"
        >
          <FilePlus className="w-4 h-4 text-[#0D9488] shrink-0 hidden sm:block" />
          <input
            type="text"
            required
            value={uploadTitle}
            onChange={(e) => setUploadTitle(e.target.value)}
            placeholder="Enter hospital protocol title (e.g., Nordklinik DOAC Reversal Checklist 2026)..."
            className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0D9488] text-white font-medium cursor-pointer">
            Add to Demo Index
          </button>
        </form>
      )}

      {/* Search & Category Tabs */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search NICE, AO Surgery Reference, AAOS, DGU / AWMF, or local protocols..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Document Grid + Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          {filtered.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setSelectedDoc(doc)}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                selectedDoc?.id === doc.id
                  ? 'border-[#0D9488] bg-[#0D9488]/5 dark:bg-[#0D9488]/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1728] hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1">
                <span>{doc.category}</span>
                <span>{doc.version}</span>
              </div>
              <div className="text-sm font-semibold text-[#0B1728] dark:text-white leading-snug">
                {language === 'de' ? doc.titleDe : doc.title}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {doc.sourceOrg} · {doc.reviewStatus}
              </div>
            </button>
          ))}
        </div>

        {/* Document Preview */}
        <div className="lg:col-span-7 space-y-5">
          {selectedDoc && (
            <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#0D9488]">
                    {selectedDoc.category} · {selectedDoc.version} · {selectedDoc.reviewStatus}
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1728] dark:text-white">
                    {language === 'de' ? selectedDoc.titleDe : selectedDoc.title}
                  </h3>
                  <div className="text-xs text-slate-500">{selectedDoc.sourceOrg}</div>
                </div>
                {selectedDoc.externalUrl && (
                  <a
                    href={selectedDoc.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#2563EB] hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <span>Official Source</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedDoc.summary}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Key Clinical Guidance Points
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {selectedDoc.keyPoints.map((kp) => (
                    <li key={kp}>{kp}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Simulated Future RAG Retrieval Demonstration */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1728] dark:text-white">
              <Sparkles className="w-4 h-4 text-[#0D9488]" />
              <span>Simulated Future RAG Retrieval Workflow</span>
            </div>
            <p className="text-xs text-slate-500">
              Demonstrates how a future clinical retrieval pipeline indexes verified guideline chunks and surfaces source citations inside the AI consultation.
            </p>
            <form onSubmit={runSimulatedRag} className="flex gap-2 text-xs">
              <input
                type="text"
                value={ragQuery}
                onChange={(e) => setRagQuery(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#0D9488] text-white font-medium cursor-pointer">
                Simulate Retrieval
              </button>
            </form>
            <div className="space-y-2 pt-1">
              {ragResults.map((doc) => (
                <button
                  key={`rag-${doc.id}`}
                  type="button"
                  onClick={() => setSelectedDoc(doc)}
                  className="w-full text-left p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-[#0D9488] cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <BookOpen className="w-3.5 h-3.5 text-[#0D9488]" />
                    <span>{doc.title}</span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-400 mt-1">
                    Retrieved excerpt: &ldquo;{doc.keyPoints[0]}&rdquo;
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
