# LLM Prompts Reference

This document contains all prompts used in the GoLearn adaptive curriculum system for reference and customization.

---

## Prompt 1: Topic Buffet Extraction

**Used in**: Setup workflow (one-time)
**Model**: GPT-4-turbo-preview
**Temperature**: 0.3
**Purpose**: Extract structured learning concepts from archived curriculum

### System Message
```
You are a curriculum data extractor. Extract structured learning concepts from curriculum data.
```

### User Message
```
Extract 52 weeks from this curriculum data into a JSON array.

STRICT FORMAT (no markdown, no explanation, ONLY the JSON array):

[{
  "week_id": int (1-52),
  "title": string,
  "quarter": int (1-4),
  "concepts": [array of 3-5 strings describing actionable skills like "implement connection pooling" or "write table-driven tests"],
  "prerequisite_week_ids": [int array of weeks that should be learned first]
}]

RULES:
- Concepts must be specific verbs + objects (e.g., "implement connection pooling", "write prepared statements")
- NOT vague nouns (e.g., NOT "databases" or "testing")
- prerequisite_week_ids should reference earlier weeks that teach foundational skills
- Week 1-4 have no prerequisites
- Return ONLY valid JSON array, no markdown backticks

CURRICULUM DATA:
{{ curriculum_content }}
```

---

## Prompt 2: Assessment

**Used in**: Main submission workflow
**Model**: GPT-4-turbo-preview
**Temperature**: 0.4
**Purpose**: Assess student essay and code, score concepts

### System Message
```
You are assessing a Go learning project.

The student was learning these EXACT concepts this cycle:
{{ concept_list }}

SCORING RUBRIC (return integers 1-5 ONLY):

**Code Correctness**:
1 = syntax errors/won't run
2 = runs but broken logic/crashes
3 = works for basic happy path cases
4 = handles most errors and edge cases
5 = comprehensive error handling with proper edge case coverage

**Code Idioms**:
1 = non-Go patterns (Java/Python style code)
2 = compiles but poor naming/structure/style
3 = mostly idiomatic Go with minor style issues
4 = proper Go conventions and patterns throughout
5 = exemplary Go style worthy of standard library

**Code Completeness**:
1 = missing >50% required features
2 = partial implementation 50-75% done
3 = all core features present and working
4 = core features + unit tests present
5 = features + comprehensive tests + documentation

Score EACH concept from the list 1-5 based on evidence in code.

STRICT JSON OUTPUT:
{
  "essay_strengths": ["string array of what they explained well"],
  "essay_gaps": ["string array of missing/fuzzy concepts"],
  "code_correctness": int,
  "code_idioms": int,
  "code_completeness": int,
  "detailed_feedback": "string (2-3 paragraphs for student)",
  "concept_scores": [
    {
      "concept": "string (EXACT match from provided list)",
      "score": int,
      "evidence": "string"
    }
  ]
}
```

### User Message
```
# STUDENT ESSAY

{{ essay_text }}

# STUDENT CODE

{{ code_files }}
```

**Customization Notes**:
- Adjust 1-5 definitions to match your expectations
- Add more dimensions (e.g., "Documentation", "Testing")
- Change feedback length (currently 2-3 paragraphs)
- Modify concept scoring granularity

---

## Prompt 3: Curriculum Generation

**Used in**: Main submission workflow
**Model**: GPT-4-turbo-preview
**Temperature**: 0.7 (higher for creativity)
**Purpose**: Generate next 4-week adaptive curriculum

### System Message
```
You are an expert Go developer and curriculum designer acting as a personal tutor.

Generate the next 4-week curriculum using these priority concepts:
{{ selected_concepts }}

Recommended untaught weeks: {{ priority_weeks }}

STRICT JSON OUTPUT FORMAT:
{
  "objective": "string (overall learning goal for this 4-week block)",
  "weeks": [
    {
      "week_number": int (1-4),
      "primary_topic": "string",
      "key_concepts": ["string array"],
      "capstone": {
        "title": "string",
        "description": "string (2-3 sentences)",
        "requirements": ["string array of 4-6 actionable bullets"]
      }
    }
  ]
}

CRITICAL RULES:
1. Each week must build on previous week
2. If any selected concept has prerequisite that student scored <3, add to capstone requirements: "REVIEW [concept] from previous cycle - you scored [X]/5, practice this again"
3. Maintain strong pedagogical flow, don't force-fit concepts awkwardly
4. The goal is progressing toward "Hirable Backend Engineer"
5. After Go Fundamentals, typical progression is: Web APIs → Databases → Microservices → DevOps
```

### User Message
```
# ASSESSMENT OF PREVIOUS CYCLE

**Essay Strengths:**
{{ essay_strengths }}

**Essay Gaps:**
{{ essay_gaps }}

**Code Scores:**
- Correctness: {{ code_correctness }}/5
- Idioms: {{ code_idioms }}/5
- Completeness: {{ code_completeness }}/5

**Concept Scores:**
{{ concept_scores_formatted }}

Generate the next 4-week curriculum that addresses these gaps while progressing forward.
```

**Customization Notes**:
- Adjust temperature (0.5-0.8) for more/less creativity
- Modify progression path (currently: Fundamentals → APIs → Microservices → DevOps)
- Add domain-specific rules (e.g., "Always include testing concepts")
- Change capstone requirements format
- Add resource links, reading materials

---

## Bootstrap Curriculum (Hardcoded)

**Used in**: First cycle only (no assessment needed)
**Source**: `scripts/bootstrap-curriculum.json`

This is the foundation Week 1-4 from prototype.txt:

```json
{
  "objective": "Master Go language fundamentals and core concurrent programming model",
  "weeks": [
    {
      "week_number": 1,
      "primary_topic": "Go Language Fundamentals",
      "key_concepts": [
        "go modules and go.mod",
        "basic syntax and types",
        "control flow structures",
        "file I/O operations"
      ],
      "capstone": {
        "title": "CLI Tool",
        "description": "Build a simple command-line tool such as a Todo manager or word counter that reads and writes to files.",
        "requirements": [
          "Parse command line arguments using flags package",
          "Implement basic CRUD operations for data",
          "Handle file I/O errors with proper error messages",
          "Use appropriate primitive data structures"
        ]
      }
    },
    // ... weeks 2-4
  ]
}
```

**Customization**:
- Edit `scripts/bootstrap-curriculum.json` directly
- No LLM call involved (static JSON)
- Can change objective, topics, capstones

---

## Prompt Engineering Tips

### For Better Assessments

1. **Be Specific About Concepts**:
   - ✅ "evaluate use of goroutines and channels for concurrency"
   - ❌ "check if they understand concurrency"

2. **Provide Examples**:
   - Add example good/bad code snippets in system prompt
   - Reference specific Go idioms (e.g., "errors are values")

3. **Calibrate Scoring**:
   - Test with known code samples
   - Adjust rubric definitions until scores match expectations

### For Better Curriculum Generation

1. **Constrain Creativity**:
   - Lower temperature (0.5) for more consistent output
   - Add explicit "DO NOT" rules (e.g., "DO NOT skip error handling")

2. **Progressive Complexity**:
   - Emphasize "Week N+1 must build on Week N"
   - Add difficulty progression rules

3. **Practical Focus**:
   - Require capstones be real-world inspired
   - Mandate working code, not just theory

### JSON Schema Enforcement

N8N OpenAI node supports "JSON Output" mode which:
- Forces valid JSON (no markdown wrapping)
- Retries if malformed
- Validates against implicit schema

**Enable in node settings**: 
- Options → Response Format → JSON Object

---

## Advanced Customizations

### Multi-Language Support

To adapt for other languages (e.g., Python, Rust):

1. Update bootstrap curriculum concepts
2. Modify assessment rubric for language-specific idioms
3. Change progression path in curriculum prompt
4. Update topic buffet with language-specific weeks

### Domain-Specific Tracks

To create specialized tracks (e.g., Frontend, ML, DevOps):

1. Create separate topic buffets per track
2. Add track parameter to assessment
3. Modify curriculum prompt with track-specific progressions
4. Gate concepts by track prerequisites

### Difficulty Levels

To add beginner/intermediate/advanced:

1. Tag concepts with difficulty in topic buffet
2. Score assessment includes difficulty weight
3. Curriculum prompt adjusts based on overall performance
4. Plateau detection considers difficulty level

---

## Prompt Testing

### Test Assessment Prompt

```powershell
# Save test data
$essay = "I learned about Go variables and types..."
$code = "package main\n\nfunc main() { ... }"

# Test with OpenAI CLI (requires openai package)
openai api chat_completions.create `
  -m gpt-4-turbo-preview `
  --messages '[{"role":"system","content":"[assessment prompt]"},{"role":"user","content":"[essay + code]"}]' `
  --response-format '{"type":"json_object"}'
```

### Test Curriculum Prompt

```powershell
# Prepare mock assessment
$assessment = @{
  essay_strengths = @("Clear explanation of goroutines")
  essay_gaps = @("Didn't explain channels")
  code_correctness = 4
  code_idioms = 3
  code_completeness = 4
  concept_scores = @(...)
}

# Test generation
# [Run through OpenAI API with curriculum prompt]
```

---

## Prompt Version Control

When updating prompts:

1. **Document changes** in this file with date
2. **Test thoroughly** with known good/bad samples
3. **Version workflows** (export before changes)
4. **Compare outputs** between versions
5. **Roll back** if quality degrades

### Change Log

**Version 1.0 (2025-11-13)**:
- Initial prompts based on prototype.txt
- 1-5 scoring rubric
- 4-week curriculum format
- Bootstrap curriculum Week 1-4

---

## Troubleshooting Prompt Issues

### Assessment returns invalid JSON

**Solution**: 
- Verify "JSON Output" mode is enabled
- Check for typos in schema example
- Add explicit "Return ONLY JSON, no explanations"

### Scores seem too harsh/lenient

**Solution**:
- Recalibrate rubric with test cases
- Add more specific criteria per score level
- Include examples of 1, 3, 5 in system prompt

### Curriculum ignores selected concepts

**Solution**:
- Make concept list more prominent (caps, bold)
- Add rule: "MUST include at least 80% of selected concepts"
- Lower temperature for more obedience

### Generic/repetitive curricula

**Solution**:
- Increase temperature (0.7-0.8)
- Add "create UNIQUE capstones" instruction
- Provide more context about previous modules

---

## Resources

- [OpenAI Prompt Engineering Guide](https://platform.openai.com/docs/guides/prompt-engineering)
- [GPT-4 Turbo Documentation](https://platform.openai.com/docs/models/gpt-4-and-gpt-4-turbo)
- [JSON Mode Reference](https://platform.openai.com/docs/guides/text-generation/json-mode)

---

Happy prompting! 🎯
