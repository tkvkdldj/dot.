//독서토론 책 선택
import {
    ScrollView, StyleSheet, Text, View,
    TextInput, FlatList, Image, Pressable, Keyboard
} from "react-native";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { useState, useEffect, useCallback } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import SearchIcon from '../../../../assets/icons/magnifyingglass.svg';
import Button from '../../../components/Common/Button';
import HR from "../../../components/Common/HR";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import axios from 'axios';
import { useUserState } from "../../../contexts/UserContext"; //현재 로그인된 사용자 정보
import { useDiscussion } from "../../../contexts/DiscussionContext"; //데이터 전역저장
import SearchField from "../../../components/Feed/SearchField";
import { useScale } from "../../../hooks/useScale";
import AntDesign from '@expo/vector-icons/AntDesign'; //체크
import CheckIcon from "../../../../assets/icons/checkmark_white.svg";

const MakeBookScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const route = useRoute();

    const [user] = useUserState(); //사용자 정보
    const [bookData, setBookData] = useState([]); //받아온 도서 정보

    // 새로운 플로우로 진입한 경우만 초기화
    const { form, updateForm, resetForm, resetFields } = useDiscussion(); //전역 저장

    useFocusEffect(
        useCallback(() => {
            // 새로운 플로우로 진입한 경우만 초기화
            if (route.params?.isNewFlow) {
                resetForm(); // 전체 초기화
                // 파라미터 제거 (한 번만 실행되게)
                navigation.setParams({ isNewFlow: false });
            }
        }, [route.params?.isNewFlow, updateForm])
    );

    //이미지 크기
    const COLS = 3;
    const currentStep = 0;

    useEffect(() => {
        if (!user?.u_idx) return;

        //내 서재에 있는 도서 데이터 불러오기
        const fetchLibrary = async () => {
            try {
                const response = await axios.get('주소/library/user', {
                    params: { u_idx: user.u_idx },
                });

                setBookData(response.data.books); // bookList 상태에 데이터 저장
                console.log('도서 데이터 응답 : ', response.data);
            } catch (error) {
                console.error('도서 불러오기 실패 : ', error);
            }
        };
        fetchLibrary();

    }, [user]);

    //책표지 렌더 함수
    const renderBookItem = ({ item }) => {
        const isSelected = form.bookIsbn === item.m_isbn; // 선택 여부 체크

        return (
            <View>
                <Pressable
                    style={{ width: scale(116), height : verticalScale(154) }}
                    onPress={() => {
                        // context에 isbn 저장
                        updateForm({ bookIsbn: item.m_isbn });
                    }}
                >
                    <Image
                        source={{ uri: item.m_cover }}
                        style={styles.bookImage}
                        resizeMode="stretch"
                        onError={(e) =>
                            console.log("이미지 로드 실패:", item.m_cover, e.nativeEvent.error)
                        }
                    />
                    {isSelected && (
                        <View style={styles.overlay}>
                            <View style={{
                                width: scale(52), height: scale(52),
                                borderRadius: scale(52) * 0.5, backgroundColor: PRIMARY.DEFAULT,
                                alignItems: 'center', justifyContent: 'center'
                            }}>
                               <CheckIcon/>
                            </View>
                        </View>
                    )}
                </Pressable>
                <Text
                    numberOfLines={1}
                    ellipsizeMode='tail'
                    style={{
                        marginTop: 10,
                        fontSize: moderateScale(14),
                        fontWeight: '500',
                        width: scale(116),
                        color: BLACK
                    }}>
                    {item.m_title}
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode='tail'
                    style={{
                        marginTop: 5,
                        fontSize: moderateScale(14),
                        fontWeight: '300',
                        width: scale(116),
                        color: BLACK
                    }}
                >
                    {item.m_author}
                </Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            <View style={[styles.content, {paddingBottom : verticalScale(80) + bottom}]}>
                {/* 단계바 UI */}
                <View style={styles.stepBarContainer}>
                    {Array.from({ length: 4 }).map((_, idx) => {
                        const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
                        return (
                            <View
                                key={idx}
                                style={[
                                    styles.stepDot,
                                    { width: scale(85) },
                                    isActive && styles.stepDotActive
                                ]}
                            />
                        );
                    })}
                </View>

                {/* 인트로 멘트 */}
                <Pressable 
                onPress={()=>{Keyboard.dismiss();}}
                style={[styles.introBox]}>
                    <Text style={[styles.introMent, { fontSize: moderateScale(20), lineHeight : verticalScale(30) }]}>{'어떤 책으로 토론을\n만들어 볼까요?'}</Text>
                    <Text style={[styles.step, { fontSize: moderateScale(20) }]}>Step {currentStep + 1}</Text>
                </Pressable>

                <View>

                    <View style={styles.searchBox}>
                        <SearchField
                            styles={{
                                searchBox: { width: scale(370), alignSelf: 'center' }
                            }}
                        />
                    </View>

                    {/* 책표지 화면 */}
                    <FlatList
                        data={[...bookData]} 
                        keyExtractor={(item) => (item.id || item.m_idx).toString()}
                        renderItem={renderBookItem}
                        numColumns={COLS}
                        columnWrapperStyle={{
                            justifyContent: 'flex-start',
                            gap: 3,
                            marginBottom: verticalScale(16),
                            marginLeft : scale(5),
                        }}
                        contentContainerStyle={{ 
                            paddingBottom: bottom + verticalScale(320),
                        }}
                        showsVerticalScrollIndicator={false} 
                        keyboardShouldPersistTaps="handled" 
                        bounces={false}
                    />
                </View>
            </View>

            {/* 다음 버튼 */}
            {/* 하단 고정 버튼 (절대배치) */}
            <View
                style={[
                    styles.stickyButtonWrap,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
                pointerEvents="box-none"
            >
                <View style={styles.buttonContainer}>
                    <Button
                        title="다음"
                        onPress={() => {
                            console.log("최종 선택된 ISBN:", form.bookIsbn);
                            resetFields(['title', 'content']);
                            navigation.navigate(
                                MainRoutes.DISCUSSION_STACK, { screen: 'DiscussTitle' }
                            );

                        }}
                        styles={{
                            container: { width: '100%' }
                        }}
                        disabled={!form.bookIsbn}
                    />
                </View>
            </View>
        </View>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    content: {
        paddingHorizontal: 20,
    },
    stepBarContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginVertical: 20,
        gap: 5,
    },
    stepDot: {
        height: 2,      
        borderRadius: 2,
        backgroundColor: GRAY.LIGHT,
    },
    stepDotActive: {
        backgroundColor: BLACK, 
    },
    introBox: {
        flexDirection: 'row',       
        alignItems: 'center',       
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    introMent: {
        fontWeight: '300',
    },
    step: {
        color: PRIMARY.LIGHT,
        fontWeight: '600',
        marginBottom: 30,
    },

    //검색창 영역
    searchBox: {
        flexDirection: 'row',      
        alignItems: 'center',      
        marginBottom: 20,
    },
    icon: {
        padding: 4,
        marginBottom: 5,
    },
    searchInput: {
        flex: 1,
        height: 50,
        fontSize: 15,
        paddingLeft: 5,
        paddingBottom: 5,
        color: 'black',
    },

    //책표지
    bookImage: {
        width: '100%',
        height: '100%',
        borderRadius : 2,
    },
    //이미지 선택
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderRadius : 2,
        alignItems: 'center',
        justifyContent: 'center'
    },

    //다음 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 20,
        paddingTop: 20,
        // 상단 그림자 효과
        shadowColor: BLACK,
        shadowOffset: {
            width: 0,
            height: -1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },

    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    }
});

export default MakeBookScreen;