"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, Image as ImageIcon, X, ArrowLeft, CheckCircle } from "lucide-react";
import Header from "@/components/Header";
import { generateToken, generateId } from "@/lib/utils";

export default function NewProjectPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);
  const [token, setToken] = useState("");

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !preview) return;
    setCreating(true);

    // Simulate API call
    await new Promise((r) => setTimeout(r, 1000));

    const newToken = generateToken();
    setToken(newToken);
    setCreated(true);
    setCreating(false);
  }

  if (created) {
    const reviewUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/review/${token}`;
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <main className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-7 h-7 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Project created!</h1>
          <p className="text-slate-500 mb-6">
            Share this magic link with your client. They can leave pin comments without signing up.
          </p>

          <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
            <p className="text-xs text-slate-400 mb-2 text-left">Client review link</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm text-indigo-600 bg-indigo-50 px-3 py-2 rounded-lg truncate">
                {reviewUrl}
              </code>
              <button
                onClick={() => navigator.clipboard.writeText(reviewUrl)}
                className="px-3 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
              >
                Copy
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              href="/dashboard"
              className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors text-center"
            >
              Back to Dashboard
            </Link>
            <Link
              href={`/review/${token}`}
              className="flex-1 py-2.5 bg-indigo-600 rounded-xl text-sm font-medium text-white hover:bg-indigo-700 transition-colors text-center"
            >
              Open Review Page
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-2xl font-bold text-slate-900 mb-6">New Project</h1>

        <form onSubmit={handleCreate} className="space-y-5">
          {/* Project name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Project name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Brand Redesign — Acme Corp"
              required
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the design"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            />
          </div>

          {/* Client email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Client email <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="client@example.com"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            />
          </div>

          {/* Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Design file <span className="text-red-500">*</span>
            </label>

            {preview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img src={preview} alt="Preview" className="w-full max-h-64 object-contain" />
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="absolute top-2 right-2 w-7 h-7 bg-slate-900/60 text-white rounded-full flex items-center justify-center hover:bg-slate-900/80 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="absolute bottom-2 left-2 bg-emerald-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Image ready
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  dragging
                    ? "border-indigo-400 bg-indigo-50"
                    : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                }`}
              >
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-5 h-5 text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-700">
                  Drop your design here, or{" "}
                  <span className="text-indigo-600">browse</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG, WebP up to 20MB</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!name.trim() || !preview || creating}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {creating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4" />
                Create Project & Get Link
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
