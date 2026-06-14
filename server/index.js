/* 전체 앱에 라우터 등록 */
const express = require('express');
const helmet = require('helmet');
const hpp = require('hpp');
const cors = require('cors');
const dotenv = require('dotenv');
const logger = require('./config/logger');
const pool = require('./config/db');
const bookRoutes = require('./routes/bookRoutes');
const dictionaryRoutes = require('./routes/dictionaryRoutes'); 
const spellCheckRoutes = require('./routes/spellCheckRoutes');
const authRoutes = require('./routes/authRoutes');
const libraryRoutes = require('./routes/libraryRoutes'); 
const readLogsRoutes = require('./routes/readLogsRoutes'); 
const readStatRoutes = require('./routes/readStatsRoutes'); 
const missionRoutes = require('./routes/missionRoutes'); 
const discussionRoutes = require('./routes/discussionRoutes'); 
const followRoutes = require('./routes/followRoutes'); 
const userProfileRoutes = require('./routes/userProfileRoutes');
const bookDetailRoutes = require('./routes/bookDetailRoutes'); 
const userSearchRoutes = require('./routes/userSearchRoutes'); 
const gatheringRoutes = require('./routes/gatheringRoutes'); 
const freeRoutes = require('./routes/freeRoutes'); 
const relayRoutes = require('./routes/relayRoutes'); 
const timerLogsRoutes = require('./routes/timerLogsRoutes'); 
const openaiRoutes = require('./routes/openaiRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const pointRoutes = require('./routes/pointRoutes');
const ocrRoutes = require('./routes/ocrRoutes');
const hunderedRoutes = require('./routes/hundredRoutes');

dotenv.config();
logger.info("현재 NODE_ENV:", process.env.NODE_ENV);

const app = express();
app.use(cors());
app.use(express.json());
app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(hpp());

//이미지 업로드
app.use("/api/upload", uploadRoutes);
app.use("/uploads", express.static("uploads"));

//100일 글쓰기
app.use('/api/hundred', hunderedRoutes);

//ocr api
app.use('/api/ocr', ocrRoutes);

//포인트
app.use('/api/points', pointRoutes);

//타이머 도중 사전/메모
app.use('/api/timer-logs', timerLogsRoutes);

//릴레이
app.use('/api/relay', relayRoutes);

//자유피드
app.use('/api/free', freeRoutes);

//맞춤법 검사하기
app.use('/api/spellcheck', spellCheckRoutes);

//독서모임 개설하기
app.use('/api/gathering', gatheringRoutes);

//사용자 검색하기 
app.use('/api/users', userSearchRoutes);

//유저 도서 로그 가져오기
app.use('/api/book-detail', bookDetailRoutes);

//유저 프로필 가져오기 - 마이페이지
app.use('/api/profile', userProfileRoutes);

//팔로우 관리하기
app.use('/api/follow', followRoutes);

//독서토론
app.use('/api/discussion', discussionRoutes);

//사전 API 호출
app.use('/api/dictionary', dictionaryRoutes);

//openAI 호출
app.use('/api/openai', openaiRoutes);

//미션 글 저장하기
app.use('/api/mission-post', missionRoutes);

//독서 누적 시간 불러오기
app.use('/api/read-stats', readStatRoutes);

//독서로그 저장하기
app.use('/api/read-logs', readLogsRoutes);

//내 서재
app.use('/api/library', libraryRoutes);

//도서 검색
app.use('/api/books', bookRoutes);

//로그인
app.use('/api/auth', authRoutes);


//루트 테스트 라우터
app.get('/', (req, res) => {
    res.send('server is running!');
});

//DB 연결 테스트용 라우터
app.get('/db-test', (req, res) => {
    pool.query('SELECT 1', (err, results) => {
        if (err){
            logger.error('DB Error : ', err);
            return res.status(500).send('DB connection Failed!');
        }
        res.send('DB Connection Sucessed!');
    });
});

//서버 시작
const PORT = 3000;
app.listen(PORT, ()=>{
    logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});