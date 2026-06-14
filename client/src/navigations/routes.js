export const AuthRoutes = {
    SIGN_IN: 'SignIn', //로그인
    SIGN_UP_CHECK: 'SignUpCheck', //회원가입 약관 동의
    SIGN_UP_FORM: 'SignUpForm', //회원가입 폼
    SET_EMAIL : 'SetEmial', //이메일
    SET_NICKNM : 'SetNicknm', //닉네임
    SET_ID : 'SetId', //아이디
    SET_PW : 'SetPw', //패스워드
    SET_PROFILE : 'SetProfile', //프로필 이미지
    SIGN_UP_KEYWORD: 'SignUpKeyword', //회원가입 키워드 조사
    SIGN_UP_TIMER: 'SignUpTimer', //회원가입 주간 목표 시간 설정
    SIGN_UP_SUCCESS: 'SignUpSuccess', //회원가입 성공 시 이동 
}

export const MainRoutes = {
    CONTENT_TAB: 'ContentTab',
    TIMER: 'Timer', //타이머 화면
    MISSION_STACK: 'MissionStack', //미션 스택
    FEED_STACK: 'FeedStack', //피드 스택
    TIMER_STACK: 'TimerStack', //타이머 스택
    HOME_STACK: 'HomeStack', //홈 스택
    MYPAGE_STACK: 'MypageStack', //마이페이지 스택
    GATHERING_STACK: 'GatheringStack', //독서모임 스택
    DISCUSSION_STACK : 'DiscussionStack',//독서토론 스택

    BOOK_DETAIL: 'BookDetail', //도서 상세화면
    REPORT_LIST : 'ReportList', //독후감 리스트
    MEMO_LIST : 'MemoList', //메모 리스트
    AI_REVISE : 'AIRevise', //AI 교정/교열 내역
    ALARM : 'Alarm', //알림 화면
}

//타이머 스택
export const TimerRoutes = {
    DICTION_SEARCH: 'DictionSearch', //사전 검색
    DICTION_RESULT: 'DictionResult', //사전 결과
    DICTION_DETAIL : 'DictionDetail', //사전 상세
    MEMO : 'Memo', //메모 작성
    OCR_CAMERA : 'OcrCamera', // OCR 카메라
}

// 미션 스택
export const MissionRoutes = {
    MISSION: 'Mission', //미션글쓰기
    RANDOM_WORD: 'RandomWord', //랜덤 어휘 화면
    MISSION_COMP: 'MissionComp', //미션 종료 화면

    SENTENCE : 'Sentence', //고전문장 화면
    TIMEATTACK_SELECT : 'TimeattackSelect', //타임어택 시간 선택화면
    TIMEATTACK_WRITE : 'TimeattackWrite', //타임어택 작성화면

    HUNDRED_DAYS : 'HundredDays', //100일 글쓰기 화면
    HUNDRED_COMP : 'HundredComp', //100일 글쓰기 종료화면
    CALENDAR : 'Calendar', //100일 달력형
    CALENDAR_DETAIL : 'CalendarDetail', //100일 달력 디테일 화면

    RELAY_LIST : 'RelayList', //릴레이 리스트 화면
    RELAY_DETAIL : 'RelayDetail', //릴레이 상세 화면
    RELAY_SET : 'RelaySet', //릴레이 개설 화면(바텀시트에서 이전)
    RELAY_EXPAND : 'RelayExpand', //릴레이 확장 화면

    RANKING_LIST : 'RankingList', //랭킹 리스트 화면
    
}

//피드 스택
export const FeedRoutes = {
    FEED: 'Feed',
    FEED_DETAIL: 'FeedDetail',
    FEED_WRITE : 'FeedWrite', //자유 피드 작성화면

    MISSION_DETAIL: 'MissionDetail',
}

//홈 스택
export const HomeRoutes = {
    HOME: 'Home',
    GATHERING_LIST: 'GatheringList', //독서모임 리스트

    SEARCH: 'search', //홈 검색
    SEARCH_RESULT: 'searchResult', //홈 검색 결과

    QUIZ : 'Quiz', //오늘의 퀴즈
    CURATION_DETAIL : 'CurationDetail', //큐레이션 상세화면
}

//독서 모임 스택
export const GatheringRoutes = {

    GATHERING_TYPE: 'GatheringType', //종류별 리스트
    GATHERING_CURRENT : 'GatheringCurrent', //사용자 현재 좋아요/참여한 모임
    GATHERING_DETAIL: 'GatheringDetail', //독서모임 디테일 화면
    GATHERING_POST_LIST : 'GatheringPostList', //독서모임 포스트 리스트 
    GATHERING_WRITE : 'GatheringWrite', //독서모임 작성화면
    GATHERING_POST_DETAIL : 'GatheringPostDetail', //독서모임 포스트 상세화면
    GATHERING_JOIN : 'GatheringJoin', //독서모임 모임원

    GATHERING_SUBJ: 'GatheringSubj', //독서모임 개설 - 주제
    GATHERING_CHOOSE: 'GatheringChoose', //독서모임 개설 - 도서 선택(book)
    GATHERING_JENRE: 'GatheringJenre', //독서모임 개설 - 장르(subject)
    GATHERING_SET_TIME: 'GatheringSetTime', //독서모임 개설 - 시간(time)
    GATHERING_SET_NAME: 'GetheringSetName', //독서모임 개설 - 이름, 소개글
    GATHERING_SET_PEOPLE: 'GatheringSetPeople', //독서모임 개설 - 인원수
    GATHERING_KEYWORD: 'GatheringKeyword', //독서모임 개설 - 키워드
    GATHERING_IMAGE: 'GatheringImage', //독서모임 개설 - 커버사진
    GATHERING_COMP: 'GatheringComplete', //독서모임 개설 완료
}

//독서 토론 스택
export const DiscussionRoutes = {
    DISCUSS_LIST: 'DiscussList', //독서토론 리스트

    DISCUSS_MAKE: 'DiscussMake', //만들 책 선택
    DISCUSS_TITLE: 'DiscussTitle', //제목
    DISCUSS_OPTION: 'DiscussOption', //문제
    DISCUSS_SCOPE: 'DiscussScope', //참여범위
    DISCUSS_COMP: 'DiscussComplete', //토론 개설 완료

    DISCUSS_OUTLINE : 'DiscussOutline', //토론 입장 첫화면
    DISCUSS_QUIZ : 'DiscussQuiz', //토론 퀴즈 화면
    DISCUSS_CHOOSE : 'DiscussChoose', //토론 선택 화면
    DISCUSS_RESULT : 'DiscussResult', //토론 결과화면(결과+댓글)
}


//마이페이지 스택
export const MypageRoutes = {
    HOME: 'Mypage',
    FOLLOW: 'Follow', //팔로잉 팔로워 리스트
    POINT : 'Point', //포인트 확인
    MY_LIBRARY : 'MyLibrary', //내 서재 관리 
    PROFILE_UPDATE : 'ProfileUpdate', //프로필 수정
    KEYWORD_UPDATE : 'KeywordUpdate', //키워드 수정
    TIME_UPDATE : 'TimeUpdate', //주간독서시간 수정
    REPORT : 'Report', //독서리포트
    ACTIVITY : 'Activity', //활동관리
}

//바텀 내비게이터 사용
export const ContentRoutes = {
    MAIN_HOME: 'MainHome', //홈화면
    FEED_HOME: 'FeedHome', //피드
    RECORD: 'Record', //독서기록
    MISSION_HOME: 'MissionHome', //미션글쓰기
    MYPAGE_HOME: 'MypageHome', //마이페이지
}