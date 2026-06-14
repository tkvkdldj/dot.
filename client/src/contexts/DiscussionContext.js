//독서토론 개설 데이터 저장용
import { createContext, useContext, useState, useMemo } from "react";

const DiscussionContext = createContext();

const initialForm = {
  bookIsbn: null,
  title: "",
  content: "",
  options: ["", ""],
  scope: null,
  quiz: "",
  questions: ["", "", ""],
  correctIndex: null,
};

export const DiscussionProvider = ({ children }) => {
  const [form, setForm] = useState(initialForm);

  const updateForm = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  // 키들만 부분 초기화
  const resetFields = (keys) =>
    setForm((prev) => {
      const next = { ...prev };
      keys.forEach((k) => {
        next[k] = initialForm[k];
      });
      return next;
    });

  const resetForm = () => setForm(initialForm); //초기화 용도

  const value = useMemo(
    () => ({ form, updateForm, resetFields, resetForm }),
    [form]
  );


  return (
    <DiscussionContext.Provider  value={value}>
      {children}
    </DiscussionContext.Provider>
  );
};

// 커스텀 훅
export const useDiscussion = () => useContext(DiscussionContext);