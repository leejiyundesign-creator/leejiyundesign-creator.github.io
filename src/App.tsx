import { useState, useEffect } from "react";
import { PartSelector } from "./components/PartSelector";
import { PracticeSession } from "./components/PracticeSession";
import { FullTestSession } from "./components/FullTestSession";
import { Home, Menu } from "lucide-react";
import { Button } from "./components/ui/button";

type AppMode = "home" | "practice" | "fulltest";

export default function App() {
  const [mode, setMode] = useState<AppMode>("home");
  const [selectedPart, setSelectedPart] = useState<
    number | null
  >(null);
  const [selectedTestNumber, setSelectedTestNumber] = useState<1 | 2 | 3>(1);
  const [skipPart1, setSkipPart1] = useState(false);

  // 구글 애드센스 메타 태그 및 스크립트 추가
  useEffect(() => {
    // 메타 태그 추가
    const meta = document.createElement("meta");
    meta.name = "google-adsense-account";
    meta.content = "ca-pub-7089448260213394";
    document.head.appendChild(meta);

    // 스크립트 추가
    const script = document.createElement("script");
    script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7089448260213394";
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);

    return () => {
      // 컴포넌트 언마운트 시 제거
      if (document.head.contains(meta)) {
        document.head.removeChild(meta);
      }
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  const handleSelectPart = (partId: number) => {
    setSelectedPart(partId);
    setMode("practice");
  };

  const handleStartFullTest = (testNumber: 1 | 2 | 3, skipPart1?: boolean) => {
    setSelectedTestNumber(testNumber);
    setSkipPart1(skipPart1 || false);
    setMode("fulltest");
  };

  const handleGoHome = () => {
    setMode("home");
    setSelectedPart(null);
    setSelectedTestNumber(1);
    setSkipPart1(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-card/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-primary-foreground font-semibold">S</span>
              </div>
              <div>
                <h1 className="text-foreground font-semibold">
                  SJPT 시험 준비
                </h1>
                <p className="text-muted-foreground text-xs">
                  일본어 말하기 능력 시험
                </p>
              </div>
            </div>
            {mode !== "home" && (
              <Button
                variant="ghost"
                onClick={handleGoHome}
                className="flex items-center gap-2 hover:bg-secondary"
              >
                <Home className="w-4 h-4" />
                홈
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {mode === "home" && (
          <PartSelector
            onSelectPart={handleSelectPart}
            onStartFullTest={handleStartFullTest}
          />
        )}
        {mode === "practice" && selectedPart !== null && (
          <PracticeSession
            part={selectedPart}
            onExit={handleGoHome}
          />
        )}
        {mode === "fulltest" && (
          <FullTestSession onExit={handleGoHome} testNumber={selectedTestNumber} skipPart1={skipPart1} />
        )}
      </main>
    </div>
  );
}