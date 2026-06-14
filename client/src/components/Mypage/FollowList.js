//팔로우 리스트 프로필 컴포넌트
import { View, StyleSheet, Text, Alert, Pressable, Image, Dimensions } from "react-native";
import PropTypes from "prop-types";
import Button from "../Common/Button";
import Mutual from "../../../assets/icons/fibrechannel.svg";
import { BLACK, GRAY, WHITE } from "../../colors";
import AlertModal from "../../components/Common/AlertModal";
import { useState } from "react";

/*
 mode: "followers" | "following" | undefined (검색결과)
 isMutual: 부모가 내려주는 값 (i_follow && they_follow)
 onFollowBack: followers 탭에서 "팔로우(맞팔)" 누를 때
 onUnfollow: following 탭에서 "언팔" 확정할 때
 */
const FollowList = ({ nicknm, id, profileUri, mode, isMutual, onFollowBack, onUnfollow, onPressRow, isList }) => {
    const IMAGE_SIZE = Dimensions.get('window').width * 0.1;

    const isFollowers = mode === "followers";
    const isFollowing = mode === "following";
    const showButton = isFollowers || isFollowing; // 검색 모드(undefined)면 버튼 숨김

    const [modalVisible, setModalVisible] = useState(false);

    // 버튼 라벨/스타일
    let title = "팔로잉";
    let bgColor = WHITE;
    let textColor = BLACK;
    let pressedBgColor = WHITE;
    let borderStyle = { borderWidth: 0.5, borderColor: GRAY.DARK };

    if (isFollowers) {
        if (isMutual) {
            title = "맞팔로우";
            bgColor = BLACK;
            textColor = WHITE;
            pressedBgColor = BLACK;
            borderStyle = { borderWidth: 0 };
        } else {
            title = "팔로우"; // 아직 맞팔 아님
        }
    } else {
        title = "팔로잉";
    }

    //언팔로우 알림
    const confirmUnfollow = () => {
       setModalVisible(true);
    }


    const handlePressButton = () => {
        if (isFollowers) {
            if (isMutual) {
                // 맞팔 상태 -> 언팔 확인
                confirmUnfollow();
            } else {
                // 아직 안맞팔 -> 맞팔 실행
                onFollowBack && onFollowBack();
            }
        } else {
            // following 탭 -> 언팔 확인
            confirmUnfollow();
        }
    };

    const Container = onPressRow ? Pressable : View;

    return (
        <>
            <Container onPress={onPressRow}>
                <View style={styles.rowBetween}>
                    <View style={styles.rowCenter}>
                        <Image
                            source={{ uri: profileUri }}
                            resizeMode="cover"
                            style={[styles.avatar, { width: IMAGE_SIZE, height: IMAGE_SIZE, borderRadius: IMAGE_SIZE * 0.5 }]}
                        />
                        <View style={{ alignItems: "flex-start" }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
                                <Text style={styles.nick}>{nicknm}</Text>
                                {isMutual && (
                                    <View style={styles.mutualIcon}>
                                        <Mutual />
                                    </View>
                                )}
                            </View>
                            <Text style={styles.idText}>@{id}</Text>
                        </View>
                    </View>

                    {/* 버튼은 followers/following에서만 노출. 검색 모드(undefined)면 버튼 없음 */}
                    {showButton ? (
                        <Button
                            title={title}
                            onPress={handlePressButton}
                            styles={{
                                container: { width: IMAGE_SIZE * 2, },
                                button: [{ height: IMAGE_SIZE }, borderStyle],
                                title: { fontSize: 15 },
                            }}
                            bgColor={bgColor}
                            textColor={textColor}
                            pressedBgColor={pressedBgColor}
                        />
                    ) : null}
                </View>

                {isList ? (
                    <View style={styles.divider} />
                ) : (<></>)
                }

            </Container>
            <AlertModal
                visible={modalVisible} // handleDelete 발생 시
                title={"언팔로우"}
                message={`'${nicknm}'님을 언팔로우할까요?`}
                showCancelButton={true}
                onConfirm={() => {
                    setModalVisible(false);
                    onUnfollow && onUnfollow();
                }} //확인을 눌렀을 때 실제 삭제 함수 실행
                onCancel={() => {
                    setModalVisible(false);
                   
                }}
            />
        </>
    );
};

FollowList.propTypes = {
    nicknm: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired,
    profileUri: PropTypes.string.isRequired,
    mode: PropTypes.oneOf(["followers", "following"]), //검색결과는 전달x
    isMutual: PropTypes.bool.isRequired,
    onFollowBack: PropTypes.func,
    onUnfollow: PropTypes.func,
    onPressRow: PropTypes.func,
    isList: PropTypes.bool.isRequired, //구분선 넣을지 말지 여부
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    rowBetween: { marginTop: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    rowCenter: { flexDirection: "row", alignItems: "center" },
    avatar: { marginHorizontal: 10 },
    nick: { fontSize: 15, fontWeight: "600", marginHorizontal: 5, marginBottom: 5 },
    idText: { fontSize: 15, color: GRAY.DARK, marginHorizontal: 5 },
    divider: {
        marginTop: 15,
        borderBottomColor: GRAY.BRIGHT,
        borderBottomWidth: 1,
    },
    mutualIcon: { alignItems: 'center', justifyContent: 'center', backgroundColor: GRAY.LIGHT, width: 16, height: 16, borderRadius: 8 },
});


export default FollowList;