import { useInfiniteQuery } from "@tanstack/react-query";
import { TodoListApi } from "./api";
import { useCallback, useRef, useState } from "react";

export function TodoList() {

  const [enabled, setEnabled] = useState(false);

  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery({
    queryKey: ["tasks", "list"],
    queryFn: meta => TodoListApi.getTodoList({ page: meta.pageParam }, meta),
    enabled: enabled,
    initialPageParam: 1,
    getNextPageParam: result => result.next,
    select: result => result.pages.flatMap(page => page.data).flat()
  });
    const cursorRef = useIntersection(() => {
    fetchNextPage();
  });

  if (isLoading) {
    return <div>Loading</div>;
  }

  if (error) {
    return <div>Error {JSON.stringify(error)}</div>;
  }

  return (
    <div className="p-5 mx-auto max-w-[1200px] mt-10">
      <h1 className="text-3xl font-bold text-black underline mb-5">
        Todo List
      </h1>
      <button onClick={() => setEnabled(enabled => !enabled)}>
        Toggle Enqbled
      </button>
      <div
        className={`flex flex-col gap-4`}
      >
        {data?.map(todo => (
          <div className="border border-slate-300 rounded p-3" key={todo.id}>
            {todo.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-4" ref={cursorRef}>
        {!hasNextPage && <div>Немає інформації для завантаження даних</div>}
      </div>
      {isFetchingNextPage && <div>...Loading</div>}
    </div>
  );
}

export function useIntersection(onIntersect: () => void) {
  const unsubscribe = useRef<() => void>(() => {});

  return useCallback(
    (el: HTMLDivElement | null) => {
      unsubscribe.current();

      if (!el) return;

      const observer = new IntersectionObserver(entries => {
        entries.forEach(intersection => {
          if (intersection.isIntersecting) {
            onIntersect();
          }
        });
      });

      observer.observe(el);
      unsubscribe.current = () => observer.disconnect();
    },
    [onIntersect] 
  );
}

