//모임원 리스트
import { View, StyleSheet, Text, Alert, Pressable, Image, Dimensions } from "react-native";
import { BLACK, GRAY, WHITE } from "../../colors";
import OutIcon from "../../../assets/icons/gather_out.svg";
import { scale, moderateScale, verticalScale } from "../../scale";

const MemberList = ({ nicknm, customId, profileUri, readingTime, isHead }) => {
     // 초를 시간/분 형식으로 변환하는 함수
    const formatReadingTime = (seconds) => {
        if (!seconds || seconds === 0) return "00H 00M";
        
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        
        // 2자리로 패딩
        const hoursStr = String(hours).padStart(2, '0');
        const minutesStr = String(minutes).padStart(2, '0');
        
        return `${hoursStr}H ${minutesStr}M`;
    };

    return (
        <View>
            <View style={styles.rowBetween}>
                {/* 프로필 */}
                <View style={styles.rowAlign}>
                    <Image
                    source={{uri : profileUri}}
                        style={styles.profileImage}
                    />
                    {/* 닉네임 및 아이디 */}
                    <View style={styles.nickAndId}>
                        <Text style={styles.nick}>{nicknm}</Text>
                        <Text style={styles.idText}>@{customId}</Text>
                    </View>
                </View>
                {/* 시간 및 탈퇴 표시*/}
                <View style={styles.rowAlign}>
                    <Text style={styles.timeText}>{formatReadingTime(readingTime)}</Text>

                    {isHead && <OutIcon/>}
                </View>
            </View>

            {/* 구분선 */}
            <View
                style={{
                    marginTop : verticalScale(15),
                    height: verticalScale(1),
                    width: '100%',
                    backgroundColor: GRAY.LIGHT,
                }}
            />

        </View>
    );
}

const styles = StyleSheet.create({
    rowBetween: {
        marginTop: verticalScale(20),
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal : scale(15)
    },
    rowAlign : {
        flexDirection : 'row',
        alignItems : 'center',
         gap : scale(10),
    },
    nickAndId: {
        flexDirection: 'column',
    },
    profileImage: {
        width: scale(40),
        height: scale(40),
        borderRadius: scale(40) * 0.5,
        backgroundColor: GRAY.LIGHT,
    },
    nick: {
        fontSize: moderateScale(14),
        fontWeight: "600",
        marginHorizontal: 5,
        marginBottom: 5,
        color : BLACK,
    },
    idText: {
        fontSize: moderateScale(14),
        fontWeight: '400',
        color: GRAY.DEFAULT,
        marginHorizontal: 5,
        
    },
    divider: {
        marginTop: 15,
        borderBottomColor: GRAY.BRIGHT,
        borderBottomWidth: 1,
    },
    timeText : {
        fontSize : moderateScale(16),
        fontWeight : '600',
        color : BLACK
    },
});


export default MemberList;