//릴레이 리스트 포스트
import { StyleSheet, View, Pressable, Dimensions } from 'react-native';
import { useState } from 'react';
import PropTypes from 'prop-types';
import PostHeader from '../Feed/PostHeader';
import PostContent from '../Feed/PostContent';
import { GRAY, BLACK, WHITE } from '../../colors';
import ProfileRow from '../Common/ProfileRow';
import Button from '../Common/Button';
import { fontScale } from '../../fontScale';
import { useScale } from '../../hooks/useScale';
import { useUserState } from '../../contexts/UserContext';
import { IconButton, Menu } from "react-native-paper";
import { useNavigation } from '@react-navigation/native';
import { MainRoutes } from '../../navigations/routes';

const RelayPost = ({
    userIdx,
    profileUri,
    nickname,
    userId,
    title,
    text,
    originalText,
    aiText,
    isMade, //사용자가 개설한건지
    isFirst, //릴레이의 첫번째 시작인지
    isRelayList,
    joinProfiles, // 참여한 사용자 리스트 이미지
    buttonType, // 'made','join','not_join'
    isNotExist = false,
    onPress,
}) => {
    const navigation = useNavigation();

    const IMAGE_SIZE = Dimensions.get('window').width * 0.1;
    const BUTTON_SIZE = IMAGE_SIZE * 2.3;

    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();

    //미션-옵션메뉴
    const OPTION_WIDTH = Dimensions.get('window').width * 0.6;
    const [visible, setVisible] = useState(false);
    const openMenu = () => setVisible(true);
    const closeMenu = () => setVisible(false);

    // PostContent의 높이를 저장하는 state
    const [contentHeight, setContentHeight] = useState(100);


    // buttonType에 따라 버튼 UI를 반환하는 함수
    const getButtonUI = () => {
        // 'made'일 경우 버튼을 렌더링하지 않음
        if (buttonType === 'made') {
            return null;
        }

        let buttonTitle;
        let buttonStyle;

        // 'join' (참여 완료) 스타일
        const joinStyle = {
            title: "참여 완료",
            styles: {
                container: { paddingHorizontal: 0, width: BUTTON_SIZE, },
                button: {
                    marginTop: BUTTON_SIZE * 0.15,
                    borderRadius: 0,
                    height: BUTTON_SIZE * 0.38,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: GRAY.BRIGHT,
                    borderWidth: 0,
                },
                title: {
                    color: BLACK,
                    fontWeight: '500',
                    fontSize: fontScale(14),
                },
            },
        };

        // 'not_join' (릴레이 참여) 스타일
        const notJoinStyle = {
            title: "릴레이 참여",
            styles: {
                container: { paddingHorizontal: 0, width: BUTTON_SIZE, },
                button: {
                    borderRadius: 0,
                    height: BUTTON_SIZE * 0.38,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: BLACK,
                    borderWidth: 0,
                },
                title: {
                    color: WHITE,
                    fontWeight: '600',
                    fontSize: fontScale(14),
                },
            },
        };

        if (buttonType === 'join') {
            buttonTitle = joinStyle.title;
            buttonStyle = joinStyle.styles;
        } else if (buttonType === 'not_join') {
            buttonTitle = notJoinStyle.title;
            buttonStyle = notJoinStyle.styles;
        } else {
            // 그 외의 예외적인 경우에도 렌더링하지 않음
            return null;
        }

        return (
            <Button
                title={buttonTitle}
                styles={buttonStyle}
                onPress={onPress}
            />
        );
    };

    const renderedButton = getButtonUI();

    

    return (
        <View style={{ paddingHorizontal: scale(15) }}>
            <View style={{flexDirection : 'row', justifyContent : 'space-between'}}>
                <PostHeader
                    profileUri={profileUri}
                    nickname={nickname}
                    userId={userId}
                />
                {(isMade===false) && (userIdx === user.u_idx) && (<Menu
                    visible={visible}
                    onDismiss={closeMenu}
                    anchor={
                        <IconButton
                            icon="dots-horizontal" // 점3개 아이콘
                            size={27}
                            onPress={openMenu}
                        />
                    }
                    contentStyle={{
                        marginTop: 50,   // anchor에서 얼마나 떨어질지 조정
                        marginLeft: -OPTION_WIDTH * 0.8,
                        backgroundColor: GRAY.BRIGHT,
                        borderWidth: 1,
                        borderColor: GRAY.LIGHT,
                        width: OPTION_WIDTH,
                        //그림자
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },  
                        shadowOpacity: 0.02,                    
                        shadowRadius: 1,                     
                    }}
                >
                    <Menu.Item
                        onPress={() => {
                            closeMenu();
                            navigation.navigate(MainRoutes.AI_REVISE,
                                {
                                    title: title,
                                    text: originalText,
                                    aiText: aiText
                                });
                        }}
                        title="교정 ・ 교열 전 버전 보기"
                        style={{
                            height: OPTION_WIDTH * 0.13,
                            justifyContent: 'center',
                        }}
                        titleStyle={{
                            fontSize: moderateScale(16),
                        }}
                    />
                </Menu>)}
            </View>


            {isMade ?
                < PostContent
                    title={title}
                    text={text}
                    isRelay={isMade}
                    isFirst={isFirst}
                /> :
                <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', }}>
                        {/* isNotExist 값에 따라 PostContent 렌더링 방식 분기 */}
                        {isNotExist ? (
                            // isNotExist가 true: 선 없음
                            <View
                                onLayout={(event) => {
                                    const { height } = event.nativeEvent.layout;
                                    setContentHeight(height);
                                }}
                            >
                                < PostContent
                                    title={title}
                                    text={text}
                                    isRelay={isMade}
                                    styles={{
                                        container: { marginLeft: scale(50), width: scale(322) }
                                    }}
                                    isFirst={isFirst}
                                />
                            </View>
                        ) : (
                            // isNotExist가 false: 선 있음
                            <>
                                <View
                                    style={{
                                        marginTop: IMAGE_SIZE * 0.4,
                                        marginLeft: IMAGE_SIZE * 0.45,
                                        width: 2,
                                        height: contentHeight,
                                        backgroundColor: GRAY.LIGHT
                                    }}
                                />
                                <View
                                    onLayout={(event) => {
                                        const { height } = event.nativeEvent.layout;
                                        setContentHeight(height);
                                    }}
                                >
                                    < PostContent
                                        title={title}
                                        text={text}
                                        isRelay={isMade}
                                        styles={{
                                            container: { marginLeft: scale(30), width: scale(322) }
                                        }}
                                        isFirst={isFirst}
                                    />
                                </View>
                            </>
                        )}

                    </View>
                    {/* 현재 참여 + 구분선 */}
                    <View style={{ marginTop: verticalScale(24) }}>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                        }}>
                            <ProfileRow
                                images={joinProfiles}
                                overlap={5}        
                                maxVisible={3}     
                                isRelayList={isRelayList} //true일때만 텍스트
                            />

                            {/* buttonType에 따라 분기된 버튼 렌더링 */}
                            <View style={{ marginTop: -verticalScale(10) }}>
                                {renderedButton}
                            </View>
                        </View>

                    </View>
                </>
            }



        </View>
    );
};

const styles = StyleSheet.create({
    title: {
        fontWeight: '500',
        fontSize: 17,
    },

});

RelayPost.propTypes = {
    profileUri: PropTypes.string,
    nickname: PropTypes.string.isRequired,
    userId: PropTypes.string,
    title: PropTypes.string,
    text: PropTypes.string,
    isMade: PropTypes.bool,
    buttonType: PropTypes.oneOf(['made', 'join', 'not_join']).isRequired,
};

export default RelayPost;