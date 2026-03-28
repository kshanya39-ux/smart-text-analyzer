/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Type, 
  Hash, 
  FileText, 
  Smile, 
  Frown, 
  Meh, 
  Key, 
  Copy, 
  Trash2, 
  Download, 
  Sun, 
  Moon, 
  Check,
  ArrowUp,
  ArrowDown,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Simple stop words for keyword extraction
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'from', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'of', 'in', 'on', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'these', 'those'
]);

const POSITIVE_WORDS = new Set([
  'good', 'great', 'excellent', 'amazing', 'wonderful', 'happy', 'joy', 'love', 'best', 'awesome', 'fantastic', 'positive', 'bright', 'success', 'win', 'perfect', 'beautiful', 'nice', 'kind', 'smart', 'brilliant', 'super', 'cool', 'glad', 'pleased', 'satisfied', 'helpful', 'easy', 'safe', 'strong', 'healthy', 'pure', 'true', 'real', 'magic', 'dream', 'hope', 'peace', 'calm', 'gentle'
]);

const NEGATIVE_WORDS = new Set([
  'bad', 'terrible', 'awful', 'horrible', 'sad', 'angry', 'hate', 'worst', 'poor', 'negative', 'dark', 'failure', 'lose', 'broken', 'ugly', 'mean', 'stupid', 'dumb', 'weak', 'sick', 'dirty', 'fake', 'wrong', 'hard', 'difficult', 'dangerous', 'fear', 'scary', 'pain', 'hurt', 'death', 'kill', 'war', 'fight', 'cry', 'alone', 'cold', 'empty', 'boring', 'tired'
]);

export default function App() {
  const [text, setText] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);

  // Initial theme load
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
      setIsDarkMode(true);
    } else {
      document.body.classList.remove('dark-mode');
      setIsDarkMode(false);
    }
  }, []);

  const toggleTheme = () => {
    const isDarkNow = document.body.classList.toggle('dark-mode');
    setIsDarkMode(isDarkNow);
    localStorage.setItem('theme', isDarkNow ? 'dark' : 'light');
  };

  // Analysis Logic
  const analysis = useMemo(() => {
    const trimmedText = text.trim();
    if (!trimmedText) return null;

    // Basic counts
    const charCount = text.length;
    const wordCount = trimmedText ? trimmedText.split(/\s+/).length : 0;
    const sentenceCount = trimmedText ? trimmedText.split(/[.!?]+/).filter(s => s.trim().length > 0).length : 0;

    // Sentiment Analysis
    const tokens = trimmedText.toLowerCase().match(/\b\w+\b/g) || [];
    let posCount = 0;
    let negCount = 0;
    tokens.forEach(token => {
      if (POSITIVE_WORDS.has(token)) posCount++;
      if (NEGATIVE_WORDS.has(token)) negCount++;
    });

    let sentiment = 'Neutral';
    let sentimentIcon = <Meh className="w-5 h-5 text-gray-500" />;
    if (posCount > negCount) {
      sentiment = 'Positive';
      sentimentIcon = <Smile className="w-5 h-5 text-green-500" />;
    } else if (negCount > posCount) {
      sentiment = 'Negative';
      sentimentIcon = <Frown className="w-5 h-5 text-red-500" />;
    }

    // Keyword Extraction
    const freqMap: Record<string, number> = {};
    tokens.forEach(token => {
      if (!STOP_WORDS.has(token) && token.length > 2) {
        freqMap[token] = (freqMap[token] || 0) + 1;
      }
    });
    const keywords = Object.entries(freqMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);

    // Summary (First 2 sentences)
    const sentences = trimmedText.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const summary = sentences.slice(0, 2).join('. ') + (sentences.length > 2 ? '...' : '.');

    return {
      charCount,
      wordCount,
      sentenceCount,
      sentiment,
      sentimentIcon,
      keywords,
      summary
    };
  }, [text]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!text) return;
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "analysis_result.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleClear = () => setText('');

  const convertToUpper = () => setText(text.toUpperCase());
  const convertToLower = () => setText(text.toLowerCase());

  return (
    <div className="min-h-screen transition-colors duration-300 font-sans p-4 md:p-8 theme-bg theme-text">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <Zap className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Smart Text Analyzer</h1>
          </motion.div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-2 rounded-full shadow-sm theme-card"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </motion.button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Input Section */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl shadow-xl shadow-indigo-500/5 overflow-hidden theme-card"
            >
              <div className="p-4 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-800/50 theme-border border-b">
                <span className="text-sm font-medium opacity-60">Input Text</span>
                <div className="flex gap-2">
                  <button 
                    onClick={handleCopy}
                    className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-md transition-colors relative"
                    title="Copy to clipboard"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={handleClear}
                    className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 text-zinc-500 hover:text-red-600 rounded-md transition-colors"
                    title="Clear text"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your text here for analysis..."
                className="w-full h-80 p-6 bg-transparent resize-none focus:outline-none text-lg leading-relaxed placeholder:opacity-30"
              />
              <div className="p-4 border-t flex flex-wrap gap-3 theme-border">
                <button 
                  onClick={convertToUpper}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 theme-card hover:opacity-80"
                >
                  <ArrowUp className="w-4 h-4" /> UPPERCASE
                </button>
                <button 
                  onClick={convertToLower}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 theme-card hover:opacity-80"
                >
                  <ArrowDown className="w-4 h-4" /> lowercase
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={!text}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 ml-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" /> Download .txt
                </button>
              </div>
            </motion.div>
          </div>

          {/* Analysis Sidebar */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {!analysis ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full flex flex-col items-center justify-center p-8 text-center rounded-2xl border-2 border-dashed theme-border opacity-60"
                >
                  <FileText className="w-12 h-12 mb-4 opacity-20" />
                  <p className="text-sm">Enter some text to see the analysis results here.</p>
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  {/* Basic Stats Card */}
                  <div className="p-6 rounded-2xl shadow-sm theme-card">
                    <h3 className="text-sm font-semibold opacity-50 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Hash className="w-4 h-4" /> Basic Stats
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">{analysis.wordCount}</div>
                        <div className="text-xs opacity-60">Words</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">{analysis.charCount}</div>
                        <div className="text-xs opacity-60">Chars</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">{analysis.sentenceCount}</div>
                        <div className="text-xs opacity-60">Sentences</div>
                      </div>
                    </div>
                  </div>

                  {/* Sentiment Card */}
                  <div className="p-6 rounded-2xl shadow-sm theme-card">
                    <h3 className="text-sm font-semibold opacity-50 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Smile className="w-4 h-4" /> Sentiment
                    </h3>
                    <div className="flex items-center gap-3 p-3 bg-zinc-50/10 rounded-xl">
                      {analysis.sentimentIcon}
                      <span className="font-bold text-lg">{analysis.sentiment}</span>
                    </div>
                  </div>

                  {/* Keywords Card */}
                  <div className="p-6 rounded-2xl shadow-sm theme-card">
                    <h3 className="text-sm font-semibold opacity-50 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Key className="w-4 h-4" /> Top Keywords
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.keywords.length > 0 ? (
                        analysis.keywords.map((word, i) => (
                          <span 
                            key={i}
                            className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-full text-sm font-medium border border-indigo-100 dark:border-indigo-900/30"
                          >
                            {word}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm opacity-50 italic">No keywords found</span>
                      )}
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="p-6 rounded-2xl shadow-sm theme-card">
                    <h3 className="text-sm font-semibold opacity-50 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Summary
                    </h3>
                    <p className="text-sm leading-relaxed opacity-80">
                      {analysis.summary}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="mt-12 text-center opacity-40 text-sm">
        <p>© 2026 Smart Text Analyzer • Built with React & Tailwind</p>
      </footer>
    </div>
  );
}
