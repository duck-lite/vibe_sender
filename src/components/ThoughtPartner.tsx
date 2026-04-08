import { MessageSquare, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface ThoughtPartnerProps {
  feedback: string[];
}

export function ThoughtPartner({ feedback }: ThoughtPartnerProps) {
  return (
    <aside className="w-[22rem] border-l border-stone-200 bg-stone-50/80 flex flex-col p-6">
      <div className="flex items-center space-x-2 mb-8">
        <Sparkles className="text-accent w-5 h-5" />
        <h3 className="font-semibold text-sm uppercase tracking-[0.24em] text-stone-500">Thought Partner</h3>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {feedback.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-stone-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
              <MessageSquare className="w-6 h-6 text-stone-300" />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Start drafting to receive proactive suggestions on tone, clarity, and outreach quality.
            </p>
          </div>
        ) : (
          feedback.map((item, index) => (
            <motion.div
              key={`${index}-${item.slice(0, 16)}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent/10">
                  <Sparkles className="w-4 h-4 text-accent" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-stone-300">Suggestion</span>
              </div>
              <div className="mt-4 text-sm leading-7 whitespace-pre-wrap text-stone-600">{item}</div>
            </motion.div>
          ))
        )}
      </div>

      <div className="mt-6 rounded-[2rem] bg-ink p-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Quick Tip</p>
        <p className="mt-3 text-sm leading-relaxed text-stone-200">
          Select a sentence to rewrite it with a different tone, tighter structure, or stronger research fit.
        </p>
      </div>
    </aside>
  );
}
