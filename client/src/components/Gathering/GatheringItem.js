//리스트 목록
import { View, StyleSheet, Text, ImageBackground } from "react-native";
import PropTypes from "prop-types";
import { Dimensions } from "react-native";
import { GRAY, WHITE, BLACK, PRIMARY } from "../../colors";
import { LinearGradient } from "expo-linear-gradient";
import PeopleIcon from "../../../assets/icons/people.svg";
import { scale, verticalScale, moderateScale } from "../../scale";

const textMap = {
    book: '책 중심',
    time: '시간 중심',
    subject: '주제 중심'
};

const GatheringItem = ({
    type,  //book, subject, tiem에 따라 return 분기
    gatheringName, //모임 이름
    maxPeople, //정원
    joinPeople, //현재 인원
    coverUri, //커버 사진
    imageKey, // 추가 (시연용 임시 코드)
    title, //book -> 책 제목
    author, //book -> 책 저자
    time, //tiem -> 독서시간
    subject, //subject -> 주제 
}) => {
    //배너 이미지 크기
    const WIDTH = Dimensions.get('window').width * 0.44;
    const HEIGHT = WIDTH;

    const hours = type === 'time' ? Math.floor(time / 60) : 0;
    const minutes = type === 'time' ? time % 60 : 0;

    // imageKey가 있으면 로컬 이미지, 없으면 coverUri 사용
    const imageSource = { uri: coverUri };

    // type에 따른 하단 영역 렌더링 함수
    const renderBottomContent = () => {
        switch (type) {
            case 'book':
                return (
                    <View style={[styles.bottomContainer, { width: WIDTH }]}>
                        <Text style={styles.gatheringName}
                            numberOfLines={1} ellipsizeMode="tail"
                        >{gatheringName}</Text>
                        <Text style={styles.bookInfo}
                            numberOfLines={1} ellipsizeMode="tail"
                        >{title} | {author}</Text>
                        <View style={{
                            marginTop: 5,
                            flexDirection: 'row', gap: 5, alignItems: 'center'
                        }}>
                            <PeopleIcon />
                            <Text style={styles.peopleCount}>{joinPeople}/{maxPeople}</Text>
                        </View>
                    </View>
                );

            case 'time':
                return (
                    <View style={[styles.bottomContainer, { width: WIDTH }]}>
                        <Text
                            style={styles.gatheringName}
                            numberOfLines={1} ellipsizeMode="tail"
                        >{gatheringName}</Text>
                        <View style={{
                            marginTop: 5,
                            flexDirection: 'row', gap: 5, alignItems: 'center'
                        }}>
                            <PeopleIcon />
                            <Text style={styles.peopleCount}>{joinPeople}/{maxPeople}</Text>
                        </View>
                    </View>
                );

            case 'subject':
                return (
                    <View style={[styles.bottomContainer, { width: WIDTH }]}>
                        <Text style={styles.gatheringName}
                            numberOfLines={1} ellipsizeMode="tail"
                        >{gatheringName}</Text>
                        <Text style={styles.subjectText}>{subject}</Text>
                        <View style={{
                            marginTop: 5,
                            flexDirection: 'row', gap: 5, alignItems: 'center'
                        }}>
                            <PeopleIcon />
                            <Text style={styles.peopleCount}>{joinPeople}/{maxPeople}</Text>
                        </View>
                    </View>
                );

            default:
                return null;
        }
    };

    return (
        <View style={{marginTop : verticalScale(20)}}>
            <ImageBackground
                source={imageSource} // 수정된 부분 (시연용 임시 코드)
                resizeMode="cover"
                style={{
                    width: WIDTH,
                    height: HEIGHT,
                    borderRadius: 2,
                    overflow: 'hidden',
                }}>
                <LinearGradient
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    colors={['rgba(0, 0, 0, 0.3)', 'transparent', 'rgba(0, 0, 0, 0.3)']}
                    locations={[0, 0.5, 1]}
                    style={styles.overlay}
                >

                    <View style={styles.topContainer}>
                        <View style={[styles.label]}>
                            <Text style={styles.labelText}>
                                {textMap[type]}
                            </Text>
                        </View>
                    </View>

                    {/* time type일 때만 시간 표시 */}
                    {type === 'time' && (
                        <View style={styles.timeContainer}>
                            <Text style={styles.timeText}>
                                {hours}H {minutes.toString().padStart(2, '0')}M
                            </Text>
                        </View>
                    )}
                </LinearGradient>
            </ImageBackground>
            <View>
                {renderBottomContent()}
            </View>
        </View>
    );


};

GatheringItem.propTypes = {
    type: PropTypes.string.isRequired,
    gatheringName: PropTypes.string.isRequired,
    maxPeople: PropTypes.number.isRequired,
    cover: PropTypes.string.isRequired,
    joinPeople: PropTypes.number.isRequired,
    title: PropTypes.string,
    author: PropTypes.string,
    time: PropTypes.number,
    subject: PropTypes.string,
};


const styles = StyleSheet.create({
    overlay: {
        flex: 1,

    },
    topContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: scale(8),
        marginLeft : scale(8),
    },
    peopleCount: {
        color: PRIMARY.DEFAULT,
        fontSize: moderateScale(12),
        fontWeight: '500'
    },
    bottomContainer: {
        marginTop: verticalScale(12),
    },
    // book type 스타일
    gatheringName: {
        color: BLACK,
        fontWeight: '400',
        fontSize: moderateScale(16)
    },
    bookInfo: {
        color: GRAY.LIGHT,
        marginTop: 5
    },
    // time type 스타일  
    timeText: {
        color: WHITE,
        fontWeight: '600',
        fontSize: moderateScale(36)
    },
    timeContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-start',
        margin: 10,
    },
    // subject type 스타일
    subjectText: {
        color: GRAY.LIGHT,
        marginTop: 5
    },

    label: {
        backgroundColor: PRIMARY.DEFAULT,
        borderTopRightRadius: 15,
        borderBottomRightRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        height: verticalScale(25),
        alignSelf: 'flex-start',
        paddingLeft: scale(6),
        paddingRight: scale(8)

    },
    labelText: {
        fontSize: moderateScale(12),
        fontWeight: '400',
        color: BLACK
    }


});
export default GatheringItem;