"""Pre-loaded BiasLens samples (Australian context) and Empathy Simulator scenes
with branching choices, identity-specific personal beats, and age-diverse classrooms.
"""

# ─── BIASLENS SAMPLES (Australian context) ────────────────────────────────
SAMPLES = [
    {
        "id": "yr8-physics-worksheet",
        "title": "NSW Year 8 Physics — Forces & Motion",
        "context": "Adapted from a NSW Stage 4 science worksheet on Newton's laws.",
        "expected_score": 74,
        "text": (
            "STAGE 4 SCIENCE — Forces and Motion\n\n"
            "Sir Isaac Newton was a brilliant man whose laws still shape Australian engineering today, from the "
            "Sydney Harbour Bridge to the rockets launched from the Arnhem Space Centre.\n\n"
            "Q1. A bloke pushes a 50 kg trolley with a force of 100 N across a frictionless floor at the local "
            "footy club. Calculate his acceleration.\n\n"
            "Q2. The chairman of a Sydney engineering firm, Mr. Robert Johnson, designed a pedestrian bridge using "
            "Newton's laws. If the bridge supports a 2000 N load, what reaction force does it exert on him?\n\n"
            "Q3. Galileo, Newton, and Einstein were three of history's greatest minds. Each of them changed how "
            "we see the world.\n\n"
            "Bonus: Imagine you are a young engineer like the guys at CSIRO. Boys: design a paper rocket and see "
            "how far yours flies. Girls: decorate yours and time it with a stopwatch."
        ),
    },
    {
        "id": "atar-chem-prac",
        "title": "HSC Chemistry — Acids & Bases Practical",
        "context": "Sample HSC Stage 6 Chemistry practical brief.",
        "expected_score": 48,
        "text": (
            "HSC CHEMISTRY — Practical: Titration of Vinegar\n\n"
            "In this practical, each student will determine the concentration of acetic acid in a sample of "
            "Australian white vinegar using a standard NaOH solution.\n\n"
            "Background: Chemists like Antoine Lavoisier laid the foundations of titration. A skilled chemist "
            "must record his readings carefully and ensure he repeats each titration three times.\n\n"
            "Method:\n"
            "1. Each student should set up his burette and rinse it with NaOH.\n"
            "2. The lab technician (Mr. Davies) will distribute the vinegar samples.\n"
            "3. Record the colour change of the phenolphthalein indicator.\n\n"
            "Discussion: Have you considered how a chemical engineer at Orica might use this technique on an "
            "industrial scale? Ask your teacher how he scaled up the reaction."
        ),
    },
    {
        "id": "rewritten-inclusive",
        "title": "Same Worksheet — Rewritten",
        "context": "What the Year 8 worksheet looks like after one BiasLens pass.",
        "expected_score": 14,
        "text": (
            "STAGE 4 SCIENCE — Forces and Motion\n\n"
            "Newton's laws shape Australian engineering today, from the Sydney Harbour Bridge to the rockets "
            "launched from the Arnhem Space Centre. Émilie du Châtelet's translation of the Principia made his "
            "work readable across Europe — and corrected several of his calculations.\n\n"
            "Q1. Aanya pushes a 50 kg trolley with a force of 100 N across a frictionless floor. Calculate her "
            "acceleration.\n\n"
            "Q2. Aerospace engineer Aisha Bowe designs structures using Newton's laws. If a footbridge supports "
            "a 2000 N load, what reaction force does it exert?\n\n"
            "Q3. Across history, scientists have changed how we see the world: Galileo, Newton, Einstein, "
            "and — working in Australia today — Karlie Noon, a Gamilaraay astrophysicist, and Michelle Simmons, "
            "who is building one of the world's first silicon quantum computers at UNSW.\n\n"
            "Bonus: Design a paper rocket. Everyone: see how far yours flies, then time it with a stopwatch and "
            "compare designs across the class."
        ),
    },
]


# ─── EMPATHY SIMULATOR ────────────────────────────────────────────────────
# Two scenes: PRIMARY (Year 4) and SECONDARY (Year 9). Each identity is tied to one stage.
# Within each stage, the structure is the same:
#   intro_beats[3] → personal beat (identity-specific) → CHOICE → outcome[3] → closing_beat
# Identity-specific personal beats exist for both stages.
# Age-appropriate dialogue: more "encouraging-but-stereotyping" at primary level,
# more "casual default-male / boys-club" at secondary level — both reflect real audited classrooms.

SCENES = {
    "primary": {
        "title": "Year 4 Maths · 10:15 AM",
        "stage_label": "Primary School (Stage 2)",
        "intro_beats": [
            {"speaker": "Ms. Wilson", "text": "Good morning everyone! Today we're going to be little engineers and build bridges with paddle-pop sticks.",
             "signal": {"category": "Stereotype Reinforcement", "note": "'Little engineers' framed as a treat — but the boys are about to be picked first"}},
            {"speaker": "Ms. Wilson", "text": "Now I need a few strong helpers to carry the boxes from the back. Boys, can I get four hands up please?",
             "signal": {"category": "Gendered Language", "note": "Physical strength tasks gendered male — early signal that 'doing' is for boys"}},
            {"speaker": "Ms. Wilson", "text": "Lovely. Now girls, you can come up and help me hand out the pretty coloured stickers for decorating later.",
             "signal": {"category": "Stereotype Reinforcement", "note": "Building → boys; decorating → girls. Year 4 internalises the split"}},
        ],
        "choice": {
            "prompt": "Ms. Wilson asks 'who wants to test if their bridge holds the most weight?'. You really want to.",
            "options": [
                {"id": "raise", "label": "Put your hand up high",   "outcome": "You shoot your hand up — but Ms. Wilson is already calling on someone else."},
                {"id": "quiet", "label": "Look down at your bridge", "outcome": "You don't put your hand up. The decorating's nice anyway."},
            ],
            "signal": {"category": "Missing Intersectional Voices", "note": "First time you've been asked to compete — and you're already weighing whether it's 'for you'"},
        },
        "raise_outcomes": [
            {"speaker": "Ms. Wilson", "text": "Lovely energy! But let's give Tommy a go — he's been very patient.",
             "signal": {"category": "Representation Gap", "note": "Hand visibly up; teacher selects a boy who didn't volunteer (audited 4× more often)"}},
            {"speaker": "Tommy", "text": "Mine fell apart, Miss…",
             "signal": {"category": "Default-Male Examples", "note": "Boy's failed bridge gets gentle coaching; you weren't even asked"}},
            {"speaker": "Ms. Wilson", "text": "That's okay, Tommy! Engineers fail all the time. Have another go, mate.",
             "signal": {"category": "Stereotype Reinforcement", "note": "'Engineers fail' said only to a boy — failure framed as part of the male engineer journey"}},
        ],
        "quiet_outcomes": [
            {"speaker": "Tommy", "text": "I'll do it, Miss! I'll do it!",
             "signal": {"category": "Representation Gap", "note": "You knew yours was sturdier. He's louder. He gets the mic."}},
            {"speaker": "Ms. Wilson", "text": "Good on ya, Tommy. That's the engineer spirit, mate.",
             "signal": {"category": "Stereotype Reinforcement", "note": "'Engineer spirit' = a boy. The girls watching are quietly absorbing this"}},
            {"speaker": "Internal voice", "text": "Maybe I'm better at the decorating part anyway.",
             "signal": {"category": "Missing Intersectional Voices", "note": "External signal → internal belief. The leak is forming, in Year 4."}},
        ],
        "closing_beat": {"speaker": "Ms. Wilson", "text": "Right, boys — pack up the heavy stuff. Girls — tidy up the table for me, would you?",
                          "signal": {"category": "Gendered Language", "note": "'Boys lift, girls tidy' — the same script repeats every Friday"}},
    },

    "secondary": {
        "title": "Year 9 Science · NSW · 11:42 AM",
        "stage_label": "High School (Stage 5)",
        "intro_beats": [
            {"speaker": "Mr. Davies", "text": "Alright guys, settle down. Phones away. Today's Newton's second law, so try and stay awake.",
             "signal": {"category": "Gendered Language", "note": "'guys' to address a mixed Year 9 class — every audited Australian science teacher does this"}},
            {"speaker": "Mr. Davies", "text": "Right — F equals m-a. Force equals mass times acceleration. Don't overthink it. Any of you boys want to take a punt?",
             "signal": {"category": "Default-Male Examples", "note": "'Boys want to take a punt' — invitation to participate goes only one way"}},
            {"speaker": "Textbook (Fig. 4.2)", "text": "A man pushes a 50 kg cart with a force of 100 N. Calculate his acceleration.",
             "signal": {"category": "Default-Male Examples", "note": "Default-male protagonist — the 'a' in F=ma belongs to him"}},
        ],
        "choice": {
            "prompt": "You actually know this one. F over m. Two metres per second squared. Hand up?",
            "options": [
                {"id": "raise", "label": "Raise your hand", "outcome": "You raise your hand. Mr. Davies's eyes pass right over you."},
                {"id": "quiet", "label": "Stay quiet",      "outcome": "You don't bother. Liam's already saying it."},
            ],
            "signal": {"category": "Missing Intersectional Voices", "note": "Three beats in, no example has featured a woman — let alone someone like you"},
        },
        "raise_outcomes": [
            {"speaker": "Mr. Davies", "text": "Anyone? Come on, boys — Tom, what about you? Haven't heard from you all week.",
             "signal": {"category": "Representation Gap", "note": "Hand up. Teacher names a boy who hasn't volunteered. (AAUW: boys called on 4× more)"}},
            {"speaker": "Tom", "text": "Uhh… force times… something? Sorry sir.",
             "signal": {"category": "Default-Male Examples", "note": "Boy's wrong answer gets patience; you were never given a turn"}},
            {"speaker": "Mr. Davies", "text": "Close enough, mate. The boys are getting there. We'll make engineers of you yet.",
             "signal": {"category": "Stereotype Reinforcement", "note": "'We'll make engineers of you' — the future tense is reserved for the boys"}},
        ],
        "quiet_outcomes": [
            {"speaker": "Liam", "text": "Two metres per second squared, sir!",
             "signal": {"category": "Representation Gap", "note": "You knew it. He said it. He gets the credit"}},
            {"speaker": "Mr. Davies", "text": "Good lad, Liam. See, that's the engineer brain right there.",
             "signal": {"category": "Stereotype Reinforcement", "note": "'Engineer brain' coded male — internal barrier reinforced in real time"}},
            {"speaker": "Internal voice", "text": "Maybe physics really is more of a guy thing.",
             "signal": {"category": "Missing Intersectional Voices", "note": "External signal → internal belief. This is the Year 10 subject-drop forming"}},
        ],
        "closing_beat": {"speaker": "Mr. Davies", "text": "The chairman of the Engineering Club is recruiting at lunch. Boys, see me at the door — bring your mates.",
                          "signal": {"category": "Gendered Language", "note": "'chairman' + boys-only invitation to extracurricular STEM at the leak point"}},
    },
}

# Identity-specific personal beats — different for primary vs secondary stage.
IDENTITY_BEATS = {
    # ─── PRIMARY (Year 4) ─────────────────────────────────────────────
    "jess": {
        "stage": "primary",
        "label": "Jess, 9",
        "tags": "Gomeroi · First Nations · regional QLD",
        "beat": {"speaker": "Ms. Wilson", "text": "Jess, your people did wonderful traditional things — but we're learning the proper science today.",
                  "signal": {"category": "Stereotype Reinforcement", "note": "Indigenous knowledge framed as 'traditional', not 'proper science' — a 9-year-old hears that"}},
    },
    "aanya": {
        "stage": "primary",
        "label": "Aanya, 9",
        "tags": "neurodivergent · low-SES · regional NSW",
        "beat": {"speaker": "Ms. Wilson", "text": "Aanya, sweetie, can you stop tapping your pencil? You're distracting the others. Just sit still and watch.",
                  "signal": {"category": "Stereotype Reinforcement", "note": "Neurodivergent stim coded as misbehaviour; she's told to watch, not to do"}},
    },

    # ─── SECONDARY (Year 9) ───────────────────────────────────────────
    "maya": {
        "stage": "secondary",
        "label": "Maya, 14",
        "tags": "Vietnamese-Australian · first-gen migrant",
        "beat": {"speaker": "Mr. Davies", "text": "May-ah? Sorry, I'll get your name eventually. Did your old man help you with the homework? You lot are usually sharp at maths.",
                  "signal": {"category": "Stereotype Reinforcement", "note": "Mispronounced name + 'you lot' model-minority trope + assumes a male relative does her STEM"}},
    },
    "leila": {
        "stage": "secondary",
        "label": "Leila, 14",
        "tags": "wheelchair user · suburban Melbourne",
        "beat": {"speaker": "Mr. Davies", "text": "Leila, the prac lab upstairs isn't really set up for you — I've got a worksheet version here. Just do that one, yeah?",
                  "signal": {"category": "Missing Intersectional Voices", "note": "Disability framed as her exclusion problem, not the lab's design problem. Practical → boys."}},
    },
}


# Backwards-compat: a default scene for the legacy /api/scene endpoint.
SCENE = {
    "title": SCENES["secondary"]["title"],
    "identities": [
        {"id": k, "label": v["label"], "tags": v["tags"], "stage": v["stage"]}
        for k, v in IDENTITY_BEATS.items()
    ],
    "choice": SCENES["secondary"]["choice"],
    "intro_beats": SCENES["secondary"]["intro_beats"],
    "closing_beat": SCENES["secondary"]["closing_beat"],
    "closing": {
        "signal_count": 17,
        "headline": "17 invisible bias signals in 60 seconds.",
        "subline": "She gets ~4,000 hours of this before Year 10 subject selection.",
    },
}
