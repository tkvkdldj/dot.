//독서 리포트 박스
import { View, StyleSheet, Text } from "react-native";
import { GRAY, PRIMARY, BLACK } from "../../colors";
import { useScale } from "../../hooks/useScale";
import ReportIcon from "../../../assets/icons/report_icon.svg";

const ReportBox = ({ dataType, time, books, pages, posts, points, nicknm }) => {
    const { scale, verticalScale, moderateScale } = useScale();

    // 데이터 표시 로직
    const getDisplayData = () => {
        switch (dataType) {
            case "독서 시간":
                const hours = Math.floor(time / 3600);
                const minutes = Math.floor((time % 3600) / 60);
                return `${String(hours).padStart(2, '0')}H\n${String(minutes).padStart(2, '0')}M`;

            case "읽은 책":
                return `${books}권\n${pages}쪽`;

            case "작성한 글":
                return `${posts}개`;

            case "획득한 포인트":
                return `${points}p`;

            default:
                return "";
        }
    };

    // 데이터 표시 로직
    const getDisplayCompareData = () => {
        switch (dataType) {
            case "독서 시간":
                const hours = Math.floor(time / 3600);
                const minutes = Math.floor((time % 3600) / 60);
                return `${String(hours).padStart(2, '0')}H ${String(minutes).padStart(2, '0')}M 늘었어요`;

            case "읽은 책":
                return `${books}권 더, ${pages}쪽 덜 읽었어요`;

            case "작성한 글":
                return `${posts}개 더 작성했어요`;

            case "획득한 포인트":
                return `${points}p 더 획득했어요`;

            default:
                return "";
        }
    };

    // 폰트 크기 조정 로직 (4자리 이상이면 작게)
    const getFontSize = () => {
        let digitCount = 0;

        switch (dataType) {
            case "독서 시간":
                return moderateScale(100); // 시간은 항상 고정 크기

            case "읽은 책":
                digitCount = String(pages).length; // 페이지수 기준
                break;

            case "작성한 글":
                digitCount = String(posts).length;
                break;

            case "획득한 포인트":
                digitCount = String(points).length;
                break;

            default:
                return moderateScale(100);
        }

        // 4자리 이상이면 폰트 크기 축소
        return digitCount >= 4 ? moderateScale(80) : moderateScale(100);
    };

    return (
        <View style={[styles.container,
        {
            marginTop: verticalScale(20),
            width: scale(370),
            height: verticalScale(684),
            paddingHorizontal: scale(28),
            paddingVertical: verticalScale(24)

        }]}>
            {/* 수치 */}
            <View>
                <Text style={[styles.dataText, { fontSize: getFontSize() }]}>
                    {getDisplayData()}
                </Text>
            </View>

            {/* 설명 */}
            <View>
                <Text style={[styles.secondText, { fontSize: moderateScale(24) }]}>
                    {nicknm} 님의
                </Text>
                <Text style={[styles.secondText, {
                    fontSize: moderateScale(24),
                    marginTop: verticalScale(10)
                }]}>
                    이번 주 {dataType}
                </Text>

                <View style={{flexDirection : 'row', alignItems : 'flex-end', gap : scale(6)}}>
                    <ReportIcon/>
                    <Text style={[styles.thirdText, {
                        fontSize: moderateScale(20),
                        marginTop: verticalScale(16)
                    }]}>지난주보다 {getDisplayCompareData()}</Text>
                </View>

            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: PRIMARY.DEFAULT,
        borderRadius: 8,

    },
    dataText: {
        fontWeight: '400',
        color: BLACK,
    },
    secondText: {
        fontWeight: '600',
        color: BLACK,
    },
    thirdText: {
        fontWeight: '400',
        color: BLACK,
    },
});

export default ReportBox;