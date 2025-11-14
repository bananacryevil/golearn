'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

const N8N_URL = process.env.NEXT_PUBLIC_N8N_URL || 'http://localhost:5678/webhook';

interface Week {
  week_number: number;
  primary_topic: string;
  key_concepts: string[];
  capstone: {
    title: string;
    description: string;
    requirements: string[];
  };
}

interface Curriculum {
  objective: string;
  weeks: Week[];
}

interface ConceptScore {
  concept: string;
  score: number;
  evidence: string;
}

interface Assessment {
  code_correctness: number;
  code_idioms: number;
  code_completeness: number;
  detailed_feedback: string;
  essay_strengths: string[];
  essay_gaps: string[];
  concept_scores: ConceptScore[];
}

interface PlateauAlert {
  concept: string;
  cycles_struggling: number;
  message: string;
}

interface SubmitResponse {
  success: boolean;
  curriculum: Curriculum;
  assessment: Assessment | null;
  plateau_alerts: PlateauAlert[];
  next_cycle_num: number;
  message?: string;
  error_type?: string;
  error_details?: string;
}

export default function Home() {
  const [currentCurriculum, setCurrentCurriculum] = useState<Curriculum | null>(null);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAssessment, setLastAssessment] = useState<Assessment | null>(null);
  const [plateauAlerts, setPlateauAlerts] = useState<PlateauAlert[]>([]);

  // Form state
  const [essay, setEssay] = useState<string>('');
  const [repoUrl, setRepoUrl] = useState<string>('');
  const [filePaths, setFilePaths] = useState<string>('main.go');

  useEffect(() => {
    loadCurrentStatus();
  }, []);

  const loadCurrentStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${N8N_URL}/current`);
      
      if (response.data.success) {
        setCurrentCurriculum(response.data.current_curriculum);
        setCurrentCycle(response.data.current_cycle);
      }
    } catch (err: any) {
      console.error('Failed to load status:', err);
      setError('Failed to load current curriculum. Make sure N8N is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await axios.post<SubmitResponse>(`${N8N_URL}/submit`, {
        cycle_number: currentCycle,
        essay_text: essay,
        code_repo_url: repoUrl,
        code_file_paths: filePaths,
        submission_timestamp: new Date().toISOString(),
      });

      if (response.data.success) {
        setCurrentCurriculum(response.data.curriculum);
        setCurrentCycle(response.data.next_cycle_num);
        setLastAssessment(response.data.assessment);
        setPlateauAlerts(response.data.plateau_alerts);
        
        // Clear form
        setEssay('');
        setRepoUrl('');
        setFilePaths('main.go');

        // Scroll to assessment
        setTimeout(() => {
          document.getElementById('assessment')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setError(response.data.error_details || 'Submission failed');
      }
    } catch (err: any) {
      console.error('Submission error:', err);
      setError(err.response?.data?.error_details || err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreColor = (score: number): string => {
    if (score < 3) return 'red';
    if (score === 3) return 'yellow';
    return 'green';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading curriculum...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🚀 GoLearn - Adaptive Curriculum</h1>
        <p>AI-powered personalized learning • Cycle {currentCycle}</p>
      </div>

      {error && (
        <div className="error-banner">
          <h3>❌ Error</h3>
          <p>{error}</p>
          <button 
            className="button" 
            style={{ marginTop: '12px' }}
            onClick={() => setError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {plateauAlerts.length > 0 && (
        <div className="section">
          <h2>⚠️ Plateau Alerts</h2>
          {plateauAlerts.map((alert, idx) => (
            <div key={idx} className="plateau-alert">
              <strong>{alert.concept}</strong>: {alert.message}
            </div>
          ))}
        </div>
      )}

      {currentCurriculum && (
        <div className="section">
          <h2>📚 Current 4-Week Module</h2>
          <div className="objective-box">
            <strong>Objective:</strong> {currentCurriculum.objective}
          </div>
          
          {currentCurriculum.weeks.map((week) => (
            <div key={week.week_number} className="week-card">
              <h3>Week {week.week_number}: {week.primary_topic}</h3>
              
              <h4>Key Concepts</h4>
              <ul>
                {week.key_concepts.map((concept, idx) => (
                  <li key={idx}>{concept}</li>
                ))}
              </ul>

              <h4>Capstone: {week.capstone.title}</h4>
              <p>{week.capstone.description}</p>
              
              <h4>Requirements</h4>
              <ul>
                {week.capstone.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="section">
        <h2>📝 Submit Your Work</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="essay">Essay (Markdown)</label>
            <textarea
              id="essay"
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder="# What I Learned&#10;&#10;Write about what you learned, what worked, and where you struggled..."
              required
            />
            <p className="help-text">
              Explain concepts, describe your approach, and reflect on challenges
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="repo">GitHub Repository URL</label>
            <input
              id="repo"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              required
            />
            <p className="help-text">
              Your code repository must be public
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="files">Code File Paths (comma-separated)</label>
            <input
              id="files"
              type="text"
              value={filePaths}
              onChange={(e) => setFilePaths(e.target.value)}
              placeholder="main.go,handlers/api.go,models/user.go"
            />
            <p className="help-text">
              Files to review from your repository (defaults to main.go)
            </p>
          </div>

          <button 
            type="submit" 
            className="button" 
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit for Assessment'}
          </button>

          {submitting && (
            <p style={{ marginTop: '12px', color: '#7f8c8d' }}>
              ⏱️ This may take 60-120 seconds while AI reviews your work...
            </p>
          )}
        </form>
      </div>

      {lastAssessment && (
        <div id="assessment" className="section">
          <h2>📊 Assessment Results</h2>
          
          <div style={{ marginBottom: '24px' }}>
            <div className="score-bar">
              <span className="score-label">Code Correctness</span>
              <span className="score-value">{lastAssessment.code_correctness}/5</span>
              <div className="score-indicator">
                <div 
                  className={`score-fill ${getScoreColor(lastAssessment.code_correctness)}`}
                  style={{ width: `${(lastAssessment.code_correctness / 5) * 100}%` }}
                />
              </div>
            </div>

            <div className="score-bar">
              <span className="score-label">Code Idioms</span>
              <span className="score-value">{lastAssessment.code_idioms}/5</span>
              <div className="score-indicator">
                <div 
                  className={`score-fill ${getScoreColor(lastAssessment.code_idioms)}`}
                  style={{ width: `${(lastAssessment.code_idioms / 5) * 100}%` }}
                />
              </div>
            </div>

            <div className="score-bar">
              <span className="score-label">Code Completeness</span>
              <span className="score-value">{lastAssessment.code_completeness}/5</span>
              <div className="score-indicator">
                <div 
                  className={`score-fill ${getScoreColor(lastAssessment.code_completeness)}`}
                  style={{ width: `${(lastAssessment.code_completeness / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <h3 style={{ marginBottom: '12px' }}>Detailed Feedback</h3>
          <div className="feedback-text">
            {lastAssessment.detailed_feedback}
          </div>

          <h3 style={{ marginTop: '24px', marginBottom: '12px' }}>Essay Analysis</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <h4 style={{ color: '#27ae60', marginBottom: '8px' }}>✓ Strengths</h4>
              <ul style={{ paddingLeft: '20px' }}>
                {lastAssessment.essay_strengths.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 style={{ color: '#e74c3c', marginBottom: '8px' }}>⚠ Gaps</h4>
              <ul style={{ paddingLeft: '20px' }}>
                {lastAssessment.essay_gaps.map((gap, idx) => (
                  <li key={idx}>{gap}</li>
                ))}
              </ul>
            </div>
          </div>

          <h3 style={{ marginTop: '24px', marginBottom: '12px' }}>Concept Mastery</h3>
          <ul className="concept-list">
            {lastAssessment.concept_scores.map((conceptScore, idx) => (
              <li key={idx} className="concept-item">
                <span className="concept-name">{conceptScore.concept}</span>
                <span className={`concept-score ${getScoreColor(conceptScore.score)}`}>
                  {conceptScore.score}/5
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
