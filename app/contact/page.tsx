"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("Student Industrial Visit");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-v2v-bg">
      <div className="bg-gradient-to-r from-v2v-deep via-[#4B16A8] to-v2v-primary text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
            Connect With Us
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
            Contact V2V Tech
          </h1>
          <p className="mt-2 text-sm sm:text-base text-purple-100/90 max-w-2xl">
            Schedule a student industrial visit, inquire about bulk procurement,
            MSME partnerships, or submit approved stakeholder feedback.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white p-6 shadow-card border border-purple-100 space-y-4">
            <h2 className="text-lg font-extrabold text-v2v-text">
              V2V Tech – Vision To Value Technologies
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We welcome academic institutions, agricultural partners, bulk
              buyers, MSMEs, and customers to collaborate with our team.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-v2v-primary" />
                <span>engagement@v2vtech.local</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-v2v-primary" />
                <span>V2V Tech Innovation &amp; Field Operations Center</span>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-card border border-purple-100">
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="h-12 w-12 text-v2v-primary mx-auto" />
                <h2 className="text-xl font-extrabold text-v2v-text">
                  Inquiry Recorded
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thank you, {name}. Your {category} inquiry has been captured for
                  review by the V2V Tech engagement team.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setMessage("");
                  }}
                  className="mt-2 rounded-full bg-v2v-primary px-5 py-2 text-xs font-bold text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-extrabold text-v2v-text">
                  Send an Engagement Inquiry
                </h2>

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-slate-600 mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-purple-100 px-3.5 py-2.5 text-sm focus:border-v2v-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold text-slate-600 mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organization.com"
                    className="w-full rounded-xl border border-purple-100 px-3.5 py-2.5 text-sm focus:border-v2v-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-category"
                    className="block text-xs font-bold text-slate-600 mb-1"
                  >
                    Engagement Category
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-purple-100 px-3.5 py-2.5 text-sm bg-white focus:border-v2v-primary focus:outline-none"
                  >
                    <option>Student Industrial Visit</option>
                    <option>Farmer Engagement</option>
                    <option>Bulk Buyer Partnership</option>
                    <option>MSME Collaboration</option>
                    <option>Customer Support</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="block text-xs font-bold text-slate-600 mb-1"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your visit or inquiry..."
                    className="w-full rounded-xl border border-purple-100 px-3.5 py-2.5 text-sm focus:border-v2v-primary focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-v2v-primary hover:bg-v2v-primary-hover px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors"
                >
                  <Send className="h-4 w-4" />
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
