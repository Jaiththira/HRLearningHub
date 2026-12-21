"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  ActivityItem,
  Candidate,
  CertificateRecord,
  HRAppState,
  QuizAttempt,
  UserProfile,
} from "@/types/hr";
import { INITIAL_HR_STATE } from "@/lib/sampleData";

const STORAGE_KEY = "hr_learning_hub_v1";

interface HRContextValue {
  state: HRAppState;
  isLoaded: boolean;
  toggleLessonComplete: (lessonId: string, lessonTitle?: string) => void;
  addCandidate: (candidate: Omit<Candidate, "id">) => void;
  updateCandidate: (candidate: Candidate) => void;
  deleteCandidate: (id: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, "id" | "date">) => void;
  issueCertificate: (
    cert: Omit<CertificateRecord, "id" | "issuedAt">
  ) => CertificateRecord;
  completeScenario: (scenarioId: string, scenarioTitle: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  assignCourseToLearner: (learnerId: string, courseId: string) => void;
  logActivity: (
    title: string,
    category: ActivityItem["category"]
  ) => void;
  resetAllData: () => void;
}

const HRContext = createContext<HRContextValue | null>(null);

export function HRProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<HRAppState>(INITIAL_HR_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HRAppState;
        setState({
          ...INITIAL_HR_STATE,
          ...parsed,
          profile: { ...INITIAL_HR_STATE.profile, ...parsed.profile },
        });
      }
    } catch {
      // Fallback to initial state if storage is corrupted
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, isLoaded]);

  const logActivity = useCallback(
    (title: string, category: ActivityItem["category"]) => {
      const item: ActivityItem = {
        id: `act-${Date.now()}`,
        title,
        category,
        timestamp: "Just now",
      };
      setState((prev) => ({
        ...prev,
        activities: [item, ...prev.activities].slice(0, 15),
      }));
    },
    []
  );

  const toggleLessonComplete = useCallback(
    (lessonId: string, lessonTitle?: string) => {
      setState((prev) => {
        const exists = prev.completedLessonIds.includes(lessonId);
        const completedLessonIds = exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId];
        const activities =
          !exists && lessonTitle
            ? [
                {
                  id: `act-${Date.now()}`,
                  title: `Completed lesson: ${lessonTitle}`,
                  category: "course" as const,
                  timestamp: "Just now",
                },
                ...prev.activities,
              ].slice(0, 15)
            : prev.activities;
        return { ...prev, completedLessonIds, activities };
      });
    },
    []
  );

  const addCandidate = useCallback((candidate: Omit<Candidate, "id">) => {
    const newCandidate: Candidate = {
      ...candidate,
      id: `cand-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      candidates: [newCandidate, ...prev.candidates],
      activities: [
        {
          id: `act-${Date.now()}`,
          title: `Added candidate ${candidate.name} for ${candidate.role}`,
          category: "recruitment" as const,
          timestamp: "Just now",
        },
        ...prev.activities,
      ].slice(0, 15),
    }));
  }, []);

  const updateCandidate = useCallback((candidate: Candidate) => {
    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) =>
        c.id === candidate.id ? candidate : c
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          title: `Updated ${candidate.name} (${candidate.stage})`,
          category: "recruitment" as const,
          timestamp: "Just now",
        },
        ...prev.activities,
      ].slice(0, 15),
    }));
  }, []);

  const deleteCandidate = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.filter((c) => c.id !== id),
    }));
  }, []);

  const recordQuizAttempt = useCallback(
    (attempt: Omit<QuizAttempt, "id" | "date">) => {
      const newAttempt: QuizAttempt = {
        ...attempt,
        id: `qa-${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
      };
      setState((prev) => ({
        ...prev,
        quizAttempts: [newAttempt, ...prev.quizAttempts],
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Scored ${attempt.percentage}% on ${attempt.category} Quiz`,
            category: "quiz" as const,
            timestamp: "Just now",
          },
          ...prev.activities,
        ].slice(0, 15),
      }));
    },
    []
  );

  const issueCertificate = useCallback(
    (cert: Omit<CertificateRecord, "id" | "issuedAt">) => {
      const newCert: CertificateRecord = {
        ...cert,
        id: `cert-${Date.now()}`,
        issuedAt: new Date().toISOString().split("T")[0],
      };
      setState((prev) => ({
        ...prev,
        certificates: [newCert, ...prev.certificates],
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Generated Certificate: ${cert.courseName}`,
            category: "certificate" as const,
            timestamp: "Just now",
          },
          ...prev.activities,
        ].slice(0, 15),
      }));
      return newCert;
    },
    []
  );

  const completeScenario = useCallback(
    (scenarioId: string, scenarioTitle: string) => {
      setState((prev) => {
        const completedScenarioIds = prev.completedScenarioIds.includes(
          scenarioId
        )
          ? prev.completedScenarioIds
          : [...prev.completedScenarioIds, scenarioId];
        return {
          ...prev,
          completedScenarioIds,
          activities: [
            {
              id: `act-${Date.now()}`,
              title: `Completed simulation: ${scenarioTitle}`,
              category: "simulator" as const,
              timestamp: "Just now",
            },
            ...prev.activities,
          ].slice(0, 15),
        };
      });
    },
    []
  );

  const updateProfile = useCallback((profile: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profile },
    }));
  }, []);

  const assignCourseToLearner = useCallback(
    (learnerId: string, courseId: string) => {
      setState((prev) => ({
        ...prev,
        learners: prev.learners.map((l) => {
          if (l.id !== learnerId) return l;
          const exists = l.assignedCourseIds.includes(courseId);
          return {
            ...l,
            assignedCourseIds: exists
              ? l.assignedCourseIds
              : [...l.assignedCourseIds, courseId],
          };
        }),
      }));
    },
    []
  );

  const resetAllData = useCallback(() => {
    setState(INITIAL_HR_STATE);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_HR_STATE));
    } catch {
      // Ignore
    }
  }, []);

  return (
    <HRContext.Provider
      value={{
        state,
        isLoaded,
        toggleLessonComplete,
        addCandidate,
        updateCandidate,
        deleteCandidate,
        recordQuizAttempt,
        issueCertificate,
        completeScenario,
        updateProfile,
        assignCourseToLearner,
        logActivity,
        resetAllData,
      }}
    >
      {children}
    </HRContext.Provider>
  );
}

export function useHR() {
  const ctx = useContext(HRContext);
  if (!ctx) {
    throw new Error("useHR must be used within an HRProvider");
  }
  return ctx;
}
