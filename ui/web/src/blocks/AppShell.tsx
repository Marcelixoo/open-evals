import { useEffect, useMemo, useState } from 'react';

import { Bug, LoaderCircleIcon, Check, ChevronDown } from 'lucide-react';

import { Toaster } from '@/components/ui/sonner';

import { useArticles } from '@/hooks/use-articles';
import { useReportSelection } from '@/hooks/use-report-selection';
import { useReports } from '@/hooks/use-reports';
import { useAdvancedArticlesSearch } from '@/hooks/use-search-articles';

import { ExpandableSearchInput } from '@/blocks/SearchInput';
import { ReportSelector } from '@/blocks/ReportSelector';
import { ReviewHeader } from '@/blocks/ReviewHeader';
import { ControlsMenu } from '@/blocks/ControlsMenu';
import { ActionBar } from '@/blocks/ActionBar';
import { ArticleInfo } from '@/blocks/ArticleInfo';
import { UsernameDialog } from '@/blocks/UsernameDialog';

import { useUsername } from '@/context/username';
import { ArticlePreview } from './ArticlePreview';
import { usePagination } from '@/hooks/use-pagination';
import { CheckboxFilter } from './CheckboxFilter';
import { getAllTags } from '@/api/endpoints/getAllTags';
import { createTagPredicate } from '@/hooks/filter/predicates';
import { useOptionFilter } from '@/hooks/filter/use-option-filter';
import type { Tag } from '@/types/models';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTags } from '@/hooks/useTags';

export const AppShell = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [showPendingOnly, setShowPendingOnly] = useState(false);

  const [initialUrlParams] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      reportId: params.get('report_id'),
      articleId: params.get('article_id'),
    };
  });

  const { reports } = useReports();
  const { report, onSelect } = useReportSelection(reports, initialUrlParams.reportId);

  const { articles, error, refresh, lastUpdatedAt, onArticleStatusUpdated, isLoading } =
    useArticles(report);

  const {
    search,
    setSearch,
    filteredArticles: searchFilteredArticles,
  } = useAdvancedArticlesSearch(articles);

  const [allTags, setAllTags] = useState<Tag[]>([]);

  useEffect(() => {
    getAllTags().then((res) => setAllTags(res.tags));
  }, []);

  const tagFilter = useOptionFilter<Tag>(allTags, (tag) => tag.id, []);
  const tagsPredicate = useMemo(() => createTagPredicate(tagFilter.selected), [tagFilter.selected]);
  const filteredArticles = useMemo(() => {
    let articlesToFilter = searchFilteredArticles;
    articlesToFilter = articlesToFilter.filter(tagsPredicate);
    if (showPendingOnly) {
      articlesToFilter = articlesToFilter.filter((a) => a.status === 'pending');
    }
    return articlesToFilter;
  }, [searchFilteredArticles, tagsPredicate, showPendingOnly]);

  const { handleBack, handleNext, setCurrentIndex, currentIndex } = usePagination(filteredArticles);

  const { setUsername } = useUsername();

  const articleToDisplay = filteredArticles[currentIndex];
  const tags = useTags(articleToDisplay?.id);

  useEffect(() => {
    if (articleToDisplay && isInitialized) {
      const url = new URL(window.location.href);
      url.searchParams.set('report_id', report?.filename || '');
      url.searchParams.set('article_id', articleToDisplay.articleId);
      window.history.replaceState({ article_id: articleToDisplay.articleId }, '', url);
    }
  }, [articleToDisplay, report?.filename, isInitialized]);

  useEffect(() => {
    if (articles.length > 0 && !isInitialized) {
      if (initialUrlParams.articleId) {
        const articleFromUrl = articles.find((a) => a.articleId === initialUrlParams.articleId);
        // If the article exists but is 'reviewed' while the filter is on, turn off the filter
        if (articleFromUrl && articleFromUrl.status === 'reviewed' && showPendingOnly) {
          setShowPendingOnly(false);
        }
      }
      setIsInitialized(true);
    }
  }, [articles, isInitialized, showPendingOnly, initialUrlParams.articleId]);

  useEffect(() => {
    if (isInitialized) {
      let desiredIndex = 0;
      // If an article was specified in the URL, find it in the (potentially new) displayed list
      if (initialUrlParams.articleId) {
        const indexInDisplayed = filteredArticles.findIndex(
          (a) => a.articleId === initialUrlParams.articleId
        );
        if (indexInDisplayed !== -1) {
          desiredIndex = indexInDisplayed;
        }
      }
      setCurrentIndex(desiredIndex);
    }
  }, [isInitialized, filteredArticles, initialUrlParams.articleId, setCurrentIndex]);

<<<<<<< Updated upstream:ui/web/src/blocks/AppShell.tsx
  const filterByTags = (
    <CheckboxFilter<Tag>
      filterTitle={'Filter by Tag'}
      filterOptions={tags.all}
      renderLabel={(tag) => `"${tag.name}"`}
      selectedOptions={tagFilter.selected}
      onOptionSelected={(option) => {
        tagFilter.onSelected(option);
        setCurrentIndex(0);
      }}
    >
      <Button variant="secondary" size="lg">
        Filter by Tag <ChevronDown />
        {tagFilter.selected.length > 0 && (
          <Badge variant="default">{tagFilter.selected.length}</Badge>
        )}
      </Button>
    </CheckboxFilter>
  );
=======
  const allModelNames = ['gemini-2.0-flash-lite', 'gemini-2.5-pro', 'gpt-5-nano', 'gpt-4.1-mini'];

  const [modelName, setModelName] = useState(allModelNames[0]);
>>>>>>> Stashed changes:ui/web/src/blocks/ReviewToolContainer.tsx

  const content = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-[80vh]  col-span-6">
          <LoaderCircleIcon className="animate-spin h-24 w-24 text-foreground" />
          <p className="mt-4 text-foregrond">Loading Articles...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-[80vh] col-span-6">
          <div className="flex flex-col items-center justify-center p-6 text-center bg-card text-foregorund border-1 border-destructive shadow-2xl rounded-lg">
            <h2>Something went wront!</h2>
            <p className="flex items-center justify-center ">
              <Bug className="w-10 h-10 mr-2 text-destructive" />
              <span className="text-base font-bold">{error}</span>
            </p>
            <p className="text-sm text-foreground">
              Please notify our team at{' '}
              <a href="mailto:ai-team@momox.biz" className="underline">
                ai-team@momox.biz
              </a>
              .
            </p>
          </div>
        </div>
      );
    }

    if (articleToDisplay && report) {
      return (
        <>
          <ArticlePreview
            articleToDisplay={articleToDisplay}
            total={filteredArticles.length}
            report={report}
            currentIndex={currentIndex}
            onCurrentIndexChage={setCurrentIndex}
            onBack={handleBack}
            onNext={handleNext}
          />
          <ArticleInfo
            key={articleToDisplay.articleId}
            onArticleStatusUpdated={onArticleStatusUpdated}
            articleToDisplay={articleToDisplay}
            selectedTags={tags.selected}
            allTags={tags.all}
            onNewTagAdded={tags.onNewTagAdded}
            onTagSelected={tags.onTagSelected}
            loadingTags={tags.loading}
          />
<<<<<<< Updated upstream:ui/web/src/blocks/AppShell.tsx
=======
          <Root>
            <Trigger>
              {({ open }) => (
                <FloatingActionButton
                  onClick={open}
                  iconName="sparkles"
                  ariaLabel="open dialog to request Gemini"
                />
              )}
            </Trigger>

            <Content className="h-screen w-screen min-h-screen min-w-screen relative">
              <Header title="AI Playground">
                <div className="flex items-center gap-3 ml-4">
                  <Select key={modelName} value={modelName} onValueChange={setModelName}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select the model to be used" />
                    </SelectTrigger>
                    <SelectContent className="max-w-[40vw]">
                      <SelectGroup>
                        <SelectLabel>Gemini models</SelectLabel>
                        {allModelNames.map((name) => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-3 absolute left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">AI</span>
                    <span className="text-xs font-semibold text-white bg-primary px-2 py-0.5 rounded-full">
                      {articleToDisplay.predictedSize || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Human</span>
                    <span className="text-xs font-semibold text-accent bg-foreground px-2 py-0.5 rounded-full">
                      {articleToDisplay.realSize || articleToDisplay.groundtruth || 'N/A'}
                    </span>
                  </div>
                </div>
                <Closer>
                  {({ close }) => (
                    <Button variant="ghost" onClick={close} className="absolute right-0">
                      <X />
                    </Button>
                  )}
                </Closer>
              </Header>

              <Body className="py-4">
                <AiPlayground
                  initialPrompt={articleToDisplay.prompt || report.prompt}
                  articleToDisplay={articleToDisplay}
                  mocked={false}
                  modelName={modelName}
                />
              </Body>
              <Footer>
                <ImageCarouselFooter
                  onBack={handleBack}
                  onNext={handleNext}
                  onSetCurrentIndex={setCurrentIndex}
                  currentIndex={currentIndex}
                  totalItems={filteredArticles.length}
                />
              </Footer>
            </Content>
          </Root>
>>>>>>> Stashed changes:ui/web/src/blocks/ReviewToolContainer.tsx
        </>
      );
    }

    if (!articleToDisplay && showPendingOnly) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] col-span-6">
          <Check className="h-16 w-16 text-green-400" />
          <h2 className="mt-4 text-2xl font-semibold text-foreground">All Done!</h2>
          <p className="mt-2 text-foreground">There are no more articles pending review.</p>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center h-[80vh] col-span-6">
        <p className="text-center text-lg">No articles found.</p>
      </div>
    );
  };

  return (
    <div className="@container/main min-h-screen lg:h-screen font-sans lg:flex lg:flex-col bg-muted">
      <UsernameDialog />
      <ReviewHeader>
        <ExpandableSearchInput
          value={search.q}
          onChange={(v) => {
            setSearch((prev) => ({ ...prev, q: v }));
            setCurrentIndex(0);
          }}
        />
        <div className="hidden md:block">
          <ReportSelector reports={reports} selected={report} onSelect={onSelect} />
        </div>
        <ControlsMenu
          reports={reports}
          selectedReport={report}
          onReportSelection={onSelect}
          onResetUsername={() => setUsername('')}
        />
      </ReviewHeader>

      <ActionBar
        report={report}
        lastUpdatedAt={lastUpdatedAt}
        showPendingOnly={{
          toggle: () => {
            setShowPendingOnly((prev) => !prev);
            setCurrentIndex(0); // Reset index on filter change
          },
          checked: showPendingOnly,
        }}
        onRefetchArticles={refresh}
      >
        {<li>{filterByTags}</li>}
      </ActionBar>
      <main className="grid flex-grow grid-cols-1 lg:grid-cols-5 gap-8 md:gap-4 p-4 sm:p-6 lg:p-8 items-start overflow-y-auto">
        {content()}
        <Toaster position="top-right" />
      </main>
    </div>
  );
};
