//홈- 독서모임/독서토론 바로가기
import { View, StyleSheet, Text } from "react-native";
import { GRAY } from "../../colors";
import PropTypes from "prop-types";
import BookIcon from "../../../assets/icons/book_icon.svg";
import RankingIcon from "../../../assets/icons/home_ranking.svg";
import DiscussionIcon from "../../../assets/icons/home_discuss.svg";
import GatheringIcon from "../../../assets/icons/home_gathering.svg";
import { useScale } from "../../hooks/useScale";

const ShortCutMenu = ({ title, descript }) => {
    const { scale, verticalScale, moderateScale } = useScale();

    // title에 따라 아이콘 선택
    const renderIcon = () => {
        switch (title) {
            case "독서모임":
                return <GatheringIcon style={{ marginRight : scale(3)}} width={scale(30)} height={scale(30)} />;
            case "독서토론":
                return <DiscussionIcon 
                style={{marginLeft : -scale(10), marginRight : scale(3)}}
                width={scale(32)} height={scale(32)} />;
            case "랭킹":
                return <RankingIcon style={{ marginRight : scale(3)}} width={scale(32)} height={scale(32)} />;
            default:
                return <BookIcon  width={scale(32)} height={scale(32)} />;
        }
    };

    return (
        <View style={{
            width: scale(164),
            height: verticalScale(63),
            paddingVertical: scale(10),
            borderWidth: 1,
            borderColor: GRAY.LIGHT,
            borderRadius: 4,
            alignItems : 'center',
            justifyContent : 'center'
        }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent : 'center'}}>
                <View>
                    {renderIcon()}
                </View>
                <View style={{ marginLeft: scale(8), flexDirection: 'column', gap : verticalScale(5) }}>
                    <Text style={{
                        fontSize: moderateScale(16),
                        fontWeight: '600',
                    }}>{title}</Text>
                    <Text style={{
                        fontSize: moderateScale(12),
                        fontWeight: '500',
                    }}>{descript}</Text>
                </View>
            </View>
        </View>
    );

};

ShortCutMenu.propTypes = {
    title: PropTypes.string.isRequired,
    descript: PropTypes.string,
};

export default ShortCutMenu;