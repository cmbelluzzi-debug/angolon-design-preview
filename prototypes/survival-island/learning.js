const targets = {
  question: {
    targetId:'T-26CFF667F4C6AF', exerciseId:'024', name:'Asking direct questions',
    prompt:'Ask your partner one question about a place or item you need.',
    model:'Where is the water?',
    hint:'Put “is” before the thing you are asking about.',
    pattern:/^(?:hey[, ]+)?where (?:the|my|our) (?:water|boat|camp|shelter|food|rope|raft|spring|signal) is[?.!]*$/i
  },
  embedded: {
    targetId:'T-364D050FB75BEC', exerciseId:'007', name:'Reporting what you need to find',
    prompt:'Tell your partner one place or thing you still need to find.',
    model:'I don’t know where the spring is.',
    hint:'After “I don’t know where,” put the thing first and “is” after it.',
    pattern:/\b(?:i don['’]t know|we don['’]t know|could you tell me|do you know) where is (?:the|our|my) (?:spring|water|camp|raft|signal|boat|food|rope|shelter)\b/i
  },
  modal: {
    targetId:'T-25B630347FEEED', exerciseId:'L905', name:'Giving an instruction',
    prompt:'Tell the team what you must, should, or can do next to carry out your plan.',
    model:'We must build a shelter before night.',
    hint:'Use the plain form after “must,” “should,” “could,” or “can.”',
    pattern:/\b(?:i|we|you|they) (?:must|should|can|could) (?:to (?:build|find|collect|share|drink|eat|rest|take|move|signal|catch|save)|(?:build|find|collect|share|drink|eat|rest|take|move|signal|catch|save)s)\b/i
  },
  past: {
    targetId:'T-DBE49A64ED130A', exerciseId:'E-9D032DBA403E17', name:'Imagining a different result',
    prompt:'Pick an earlier decision. Explain how the outcome would have changed if you had acted differently.',
    model:'If we had saved the rope, we would have built the raft sooner.',
    hint:'For an imagined past result, use “would have” followed by the past participle.',
    pattern:/^if we (?:had|hadn['’]t) [^,.!?]+,\s*we (?:would|wouldn['’]t) have (?:build|find|go|get|take|make|leave|catch|see)\b/i
  },
  mixed: {
    targetId:'T-75E86E7A01206F', exerciseId:'E-8B308F1C2790D1', name:'Linking a past choice to the present',
    prompt:'Explain one way your situation right now would be different if you had made another choice earlier.',
    model:'If we had filled the bottle earlier, we would have more water now.',
    hint:'Use “had” plus a past participle for the earlier choice and “would” plus a plain verb for its effect now.',
    pattern:/^if we (?:had|hadn['’]t) [^,.!?]+,\s*we (?:would|wouldn['’]t) (?:be|have) (?:has|is|are|to be|to have)\b[^.!?]*\bnow\b/i
  },
  contingency: {
    targetId:'T-E31D0DC6E0FEAA', exerciseId:'E-D5A0D75681A4E4', name:'Planning for uncertainty',
    prompt:'Say what you could do now to prepare for something that might happen later today.',
    model:'I’ll collect extra wood now in case the rain starts early.',
    hint:'Use “in case” when you take a precaution now because something might happen later.',
    pattern:/\bin case (?:it|the (?:wind|rain|storm|tide|boat)) will (?:rain|start|arrive|rise|come|get)\b/i
  }
};

export function learningScene(run) {
  const hasPast = run.day > 1 || run.turn >= 3 || run.ending;
  const target = {A1:'question', A2:'embedded', B1:'modal', B2:hasPast?'past':'modal',
    C1:hasPast && !run.pending?'mixed':'contingency'}[run.level];
  const context = run.ending ? 'ending' : run.pending ? 'event:' + run.pending : 'day:' + run.day;
  return {context, ...targets[target]};
}

export function detectsPattern(scene, answer) {
  return scene.pattern.test(answer.trim().replace(/\s+/g,' '));
}

export function addEvidence(entries, run, scene, source) {
  const entry = {
    gameId:'angolon.survival-island',
    targetId:scene.targetId, exerciseId:scene.exerciseId,
    level:run.level, mode:run.mode, runId:run.runId ?? 'seed-' + run.seed,
    context:scene.context, source
  };
  if (entries.some(item => item.runId === entry.runId && item.mode === entry.mode &&
      item.context === entry.context && item.targetId === entry.targetId)) return entries;
  return [...entries,entry];
}

export function recurringPractice(entries, mode) {
  return Object.values(targets).map(target => {
    const evidence = entries.filter(entry => entry.mode === mode && entry.targetId === target.targetId);
    return {name:target.name, targetId:target.targetId, exerciseId:target.exerciseId, occurrences:evidence.length,evidence};
  }).filter(item => item.occurrences >= 2).sort((a,b) => b.occurrences-a.occurrences);
}
