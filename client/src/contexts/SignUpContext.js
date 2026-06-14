//회원가입 데이터 저장
import { createContext, useContext, useState, useMemo } from "react";

const SignUpContext = createContext();

const initialForm = {
    email : "", //이메일
    nickname: "", //닉네임
    id: "", //아이디
    password: "", //비밀번호 -> bcrypt로 암호화 저장
    coverUri: "", //사진-로컬 경로
    coverFile : "", //사진-DB저장용 파일명
    keyword : [""], //최소 1개~5개
    time : 0,
};

export const SignUpProvider  = ({ children }) => {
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
        <SignUpContext.Provider value={value}>
            {children}
        </SignUpContext.Provider>
    );
};

export const useSignUp = () => useContext(SignUpContext);