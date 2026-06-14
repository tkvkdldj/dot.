//독서모임 데이터 저장
import { createContext, useContext, useState, useMemo } from "react";

const GatheringContext = createContext();

const initialForm = {
    subject: "", //어떤 모임
    bookIsbn: null, //어떤 책
    jenre: "", //장르
    timeMin: null, //독서시간
    name: "", //모임이름
    ment: "", //모임소개
    people: null, //모임인원
    keyword: [""], //키워드
    coverUri: "", //사진-로컬 경로
    coverFile : "", //사진-DB저장용 파일명
};

export const GatheringProvider = ({ children }) => {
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
        <GatheringContext.Provider value={value}>
            {children}
        </GatheringContext.Provider>
    );
};

export const useGathering = () => useContext(GatheringContext);