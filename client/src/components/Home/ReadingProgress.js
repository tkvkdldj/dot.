//홈화면 내가 읽고 있는 책
import { View, StyleSheet, Text, Image, Pressable, ScrollView } from "react-native";
import { scale, verticalScale, moderateScale } from "../../scale";
import { GRAY, BLACK, WHITE } from "../../colors";
import ProgressBar from "../Common/ProgressBar"; //진도율

const ReadingProgress = ({ coverUri, title, author, percentage, totalPage, currentPage }) => {
    const percentageText = Math.floor(parseFloat(percentage) * 100);

    return (
        <View style={styles.readingContainer}>
            <View style={{
                marginLeft : scale(10),
                flexDirection: 'row',
                alignItems: 'center',
                gap : scale(10)
            }}>
                <Image
                    source={{ uri: coverUri }}
                    style={{
                        height: scale(60),
                        width: scale(60),
                        backgroundColor: GRAY.DEFAULT,
                    }}
                />
                {/* 전체 텍스트 배열 */}
                <View style={{
                    flexDirection: 'row', 
                    alignItems: 'center',
                }}>
                    {/* 제목과 출판사 */}
                    <View style={{
                        flexDirection: 'column',
                        gap: verticalScale(10),
                    }}>
                        <Text
                            style={styles.bookTitle}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >{title}</Text>
                        <Text
                            style={styles.bookAuthor}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >{author}</Text>
                    </View>
                    
                    {/* 퍼센티지 */}
           <Text style={styles.percentageText}>{percentageText}%</Text>
             
                </View>
            </View>
            {/* 진행률 */}
            <ProgressBar
                value={currentPage}
                total={totalPage}
                showLabel={false}
                trackColor={GRAY.LIGHT}
                fillColor={BLACK}
                height={verticalScale(4)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    readingContainer: {
        flexDirection: 'column',
        gap: verticalScale(15),
        backgroundColor: GRAY.BRIGHT,
        height: verticalScale(90),
        width: scale(320),
        paddingTop : scale(10),
        marginRight: scale(10)
    },
    bookTitle: {
        width: scale(140),
        fontSize: moderateScale(16),
        fontWeight: '600',
    },
    bookAuthor: {
        width: scale(140),
        fontSize: moderateScale(14),
        fontWeight: '400',
    },
    percentageText: {
        fontSize: moderateScale(34),
        fontWeight: '400',
        marginLeft : scale(20)
    },

});

export default ReadingProgress;