// v2.5 connector emits tiktok-live-proto/v3 messages; legacy field fallbacks are explicit.
function normalizeTikTok(data,type,avatarPath=value=>value){
  const user=data.user||data;
  const profile=user.avatarMedium?.urlList?.[0]||user.avatarThumb?.urlList?.[0]||user.profilePicture?.url?.[0]||user.profilePictureUrl||data.profilePictureUrl;
  const userId=String(user.id||user.userId||user.uniqueId||data.userId||'');
  const streak=!!data.gift?.combo||Number(data.gift?.type??data.giftType??data.giftDetails?.giftType)===1;
  const group=data.groupId&&String(data.groupId)!=='0'?`${userId}:${data.giftId}:${data.groupId}`:'';
  const messageId=String(data.common?.msgId||data.msgId||'');
  return{type,eventId:type==='gift'&&streak&&group?'gift:'+group:messageId,userId,name:user.nickname||user.uniqueId||user.displayId||data.nickname||'Khách TikTok',avatar:profile?avatarPath(profile):'',text:data.content||data.comment||'',count:Number(type==='like'?(data.count??data.likeCount??1):(data.repeatCount??1)),diamonds:Number(data.gift?.diamondCount??data.diamondCount??data.giftDetails?.diamondCount??0),streak,repeatEnd:!!Number(data.repeatEnd)};
}
module.exports={normalizeTikTok};
