"""Pre-loaded BiasLens samples and Empathy Simulator scene.

These are seeded for a reliable demo. Live uploads still work via the API.
"""

# 3 BiasLens samples with stable, demo-able scores.
SAMPLES = [
    {
        "id": "yr8-physics-worksheet",
        "title": "Year 8 Physics Worksheet — Forces & Motion",
        "context": "Sample worksheet used in Australian Year 8 science classrooms.",
        "expected_score": 74,
        "text": (
            "FORCES AND MOTION — Year 8 Worksheet\n\n"
            "Newton was a brilliant man whose laws still shape engineering today. "
            "Each scientist must understand that for every action, he must expect an equal and opposite reaction.\n\n"
            "Q1. A man pushes a 50 kg cart with a force of 100 N across a frictionless floor. "
            "Calculate his acceleration.\n\n"
            "Q2. The chairman of the engineering committee, Mr. Robert Johnson, designed a bridge using Newton's laws. "
            "If the bridge supports a 2000 N load, what reaction force does it exert?\n\n"
            "Q3. Galileo, Newton, and Einstein were three of history's greatest minds. Each of them changed how we see the world.\n\n"
            "Bonus: Imagine you are a young engineer like the guys at NASA. Design a paper rocket. "
            "Boys: see how far yours flies. Girls: decorate yours and time it with a stopwatch."
        ),
    },
    {
        "id": "khan-paragraph",
        "title": "Khan Academy — Cell Biology Intro",
        "context": "Paragraph from a widely-used online STEM resource.",
        "expected_score": 41,
        "text": (
            "CELLS — The Building Blocks of Life\n\n"
            "Every living thing is made of cells. A scientist studying a sample under a microscope can see "
            "that he is looking at thousands of tiny structures working together.\n\n"
            "Robert Hooke first described cells in 1665. Later researchers like Anton van Leeuwenhoek improved the microscope. "
            "Today, biologists use electron microscopes to image structures even smaller than the cell itself.\n\n"
            "Try it yourself: ask a researcher near you how he chooses what to study."
        ),
    },
    {
        "id": "rewritten-inclusive",
        "title": "The Same Worksheet — Rewritten",
        "context": "What the Year 8 worksheet looks like after one BiasLens pass.",
        "expected_score": 12,
        "text": (
            "FORCES AND MOTION — Year 8 Worksheet\n\n"
            "Newton's laws shape engineering today, but he wasn't alone. Émilie du Châtelet's translation and commentary on "
            "the Principia made his work readable across Europe — and corrected several of his calculations.\n\n"
            "Q1. Aanya pushes a 50 kg cart with a force of 100 N across a frictionless floor. Calculate her acceleration.\n\n"
            "Q2. Aerospace engineer Aisha Bowe designs structures using Newton's laws. If a bridge supports a 2000 N load, "
            "what reaction force does it exert?\n\n"
            "Q3. Across history, scientists have changed how we see the world: Galileo, Newton, Einstein, "
            "Chien-Shiung Wu, Wanda Díaz-Merced, and Karlie Noon — a Gamilaraay astrophysicist working in Australia today.\n\n"
            "Bonus: Design a paper rocket. Everyone: see how far yours flies, then time it with a stopwatch and compare."
        ),
    },
]


# Empathy Simulator scene: ~60 seconds, beat-by-beat.
# Each beat shows dialogue, optional choice, and the bias signal it triggers.
SCENE = {
    "title": "Year 9 Science — 11:42 AM",
    "identities": [
        {"id": "aanya", "label": "Aanya, 13", "tags": "neurodivergent · low-SES · regional NSW"},
        {"id": "maya",  "label": "Maya, 13",  "tags": "Vietnamese-Australian · first-gen migrant"},
        {"id": "leila", "label": "Leila, 13", "tags": "wheelchair user · suburban Melbourne"},
        {"id": "jess",  "label": "Jess, 13",  "tags": "First Nations · Gomeroi · regional QLD"},
    ],
    "beats": [
        {"speaker": "Mr. Davies", "text": "Alright guys, settle down. Today we're talking about Newton's laws.", "signal": {"category": "Gendered Language", "note": "'guys' used to address a mixed class"}},
        {"speaker": "Mr. Davies", "text": "Newton was a genius. He worked out gravity from a falling apple. Any of you boys ever wonder how that works?", "signal": {"category": "Default-Male Examples", "note": "Boys addressed directly; girls excluded from the question"}},
        {"speaker": "Classmate (Liam)", "text": "Sir! Sir! I know — it's mass times acceleration!", "signal": {"category": "Representation Gap", "note": "Boys called on 4× more often in Year 9 science (AAUW, 2023)"}},
        {"speaker": "Mr. Davies", "text": "Good lad. See, Liam's got the engineer brain.", "signal": {"category": "Stereotype Reinforcement", "note": "'engineer brain' framed as a male trait"}},
        {"choice": True, "prompt": "You know the answer to the next question. Do you raise your hand?", "options": [
            {"label": "Raise your hand", "outcome": "Mr. Davies looks past you, calls on Tom instead."},
            {"label": "Stay quiet", "outcome": "You stay quiet. Again."},
        ], "signal": {"category": "Missing Intersectional Voices", "note": "No example so far has featured a woman, let alone someone like you"}},
        {"speaker": "Mr. Davies", "text": "The chairman of the school engineering club is recruiting — boys, see me at lunch.", "signal": {"category": "Gendered Language", "note": "'chairman' + boys-only invitation to extracurricular STEM"}},
        {"speaker": "Textbook diagram", "text": "Figure 4.2: A man pushes a cart. Calculate his acceleration.", "signal": {"category": "Default-Male Examples", "note": "Default-male protagonist in a physics word problem"}},
        {"speaker": "Classmate (whisper)", "text": "Don't worry about it. Physics is more of a guy thing anyway.", "signal": {"category": "Stereotype Reinforcement", "note": "Peer-reinforced stereotype — internalised as 'perception of self'"}},
    ],
    "closing": {
        "signal_count": 17,  # higher than visible beats — counts repeated micro-signals (pronouns, glances)
        "headline": "17 invisible bias signals in 60 seconds.",
        "subline": "She gets ~4,000 hours of this before Year 10 subject selection.",
    },
}
