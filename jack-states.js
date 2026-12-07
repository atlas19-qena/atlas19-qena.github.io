/* Jack's states, built from the pose sheets he sent. Every pose is cropped straight out of
   his art and used exactly as drawn. Each state has a primary pose and a pool he drifts
   through while the state lasts, so the same state never shows the same pose twice in a row.
   No loop strips: the old ones were baked from the previous art and mixing them would flicker
   two different robots. */
window.JACK_STATES = {
  think: {
    pose: "thinking", alt: ["read2", "think2", "magnify", "read3", "think3"], beat: "jk-live", hold: true,
    micro: "curious",
    ar: "سيبني أشوف الكتب...",
    en: "Let me look through the books..."
  },
  answer: {
    pose: "delighted", alt: ["explaining", "thumbs", "thumbs2", "heart2"], beat: "jk-live", hold: true,
    micro: "ok",
    ar: "أهو، بكتبلك...",
    en: "Here it comes..."
  },
  idle: {
    pose: "wave", alt: ["hello", "wave2", "peek", "thumbs", "heart"], beat: "jk-idle", hold: true,
    micro: "wave",
    ar: "جاهز يا دكتور، اسأل براحتك.",
    en: "Ready when you are, doc."
  },
  correct: {
    pose: "trophy", alt: ["cheer", "cheer2", "thumbs", "thumbs2", "heart"], beat: "jk-beat", hold: false,
    micro: "trophy",
    ar: "صح كده. كمّل.",
    en: "That's right. Carry on."
  },
  wrong: {
    pose: "explaining", alt: ["think2", "doctor", "think3", "curious"], beat: "jk-beat", hold: false,
    micro: "shush",
    ar: "لأ، مش كده. الكتاب بيقول حاجة تانية.",
    en: "No, not quite. The book says otherwise."
  },
  notfound: {
    pose: "curious", alt: ["magnify", "think2", "peek", "worried"], beat: "jk-beat", hold: true,
    micro: "curious",
    ar: "مش موجود في الكتب.",
    en: "Not in the books."
  },
  ignored: {
    pose: "peek", alt: ["hello", "curious", "wave2", "sleepy"], beat: "jk-idle", hold: true,
    micro: "wave",
    ar: "لسه هنا. لو محتاج حاجة ندهني.",
    en: "Still here. Call me when you need me."
  },
  proud: {
    pose: "trophy", alt: ["cheer2", "heart2", "thumbs2", "cheer"], beat: "jk-beat", hold: false,
    micro: "trophy",
    ar: "عاش يا دكتور. دي كانت من دماغك انت.",
    en: "That one was yours, doc. Well done."
  },
  drag: {
    pose: "worried", alt: ["dizzy", "curious"], beat: "jk-jostle", hold: false,
    micro: "sleepy",
    ar: "هزّيتني يا دكتور. خلاص، سيبني أستقر.",
    en: "You're shaking me about, doc. Let me settle."
  }
};
