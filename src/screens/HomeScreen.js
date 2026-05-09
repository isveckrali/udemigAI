import { StyleSheet, Text, View, Image, ScrollView, TouchableOpacity, Alert } from 'react-native'
import React, { useEffect, useState, useRef } from 'react'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import Features from "../components/features";
import { dummyMesajlar } from "../constants";
import Voice from '@react-native-voice/voice';
import { apiCall } from '../api/openAI';
import Tts from 'react-native-tts';


const HomeScreen = () => {

  const [messages, setMessages] = useState([])
  const [recording, setRecording] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const ScrollViewRef = useRef()

  const speechStartHandler = e => {
    console.log("speechStartHandler")
  }

  const speechEndHandler = e => {
    setRecording(false)
    console.log("speechEndHandler")
  }
  const speechResultsHandler = e => {
    console.log("speechResultsHandler", e)
    const text = e.value[0]
    setResult(text)
  }

  const speechErrorHandler = e => {
    console.log("speechErrorHandler", e)
  }

  const startRecording = async () => {
    console.log("startRecording pressed");
    
    
    try {
      console.log("Voice.start before 1");
      setRecording(true);
      setSpeaking(true)

      console.log("Voice.start before");
      await Voice.start("tr-TR");
      console.log("Voice.start after");
    } catch (error) {
      console.log("start error:", JSON.stringify(error));
      setRecording(false);
    }
  };


  const fetchResponse = () => {
    if (result.trim().length > 0) {

      let newMessages = [...messages]
      newMessages.push({ role: "user", content: result.trim() })
      setMessages([...newMessages])

      updateScrollView()
      setLoading(true)

      apiCall(result.trim(), newMessages).then(res => {
        console.log("got api data: ", res)
        setLoading(false)
        if (res.success) {
          setMessages([...res.data])
          updateScrollView()
          setResult('')
          startTextToSpeech(res.data[res.data.length - 1])
        } else {
          Alert.alert("Hata", res.msg)
        }
      })
    }
  }

  const startTextToSpeech = message => {
    if (!message?.content) return;

    if (!message.content.includes('https')) {
      setSpeaking(true)
      Tts.speak(message.content, {
        iosVoiceId: 'com.apple.ttsbundle.Moira-compact',
        rate: 0.5,
      });
    }
  };

  const updateScrollView = () => {
    setTimeout(() => {
      ScrollViewRef?.current?.scrollToEnd({ animated: true })
    }, 1000)
  }

  const stopRecording = async () => {
    
    try {
      // Tts.stop() patliyor Speech expo yapmak lazim native olmuyor
      await Voice.stop()
      setRecording(false)
      setSpeaking(false);

      fetchResponse()

    } catch (error) {
      console.log("error: ", error)
      setRecording(false);
      setSpeaking(false);
    }
  }

  const clear = () => {
    setMessages([])
    Tts.stop()
  }

  const stopSpeaking = () => {
     Tts.stop(true)
    setSpeaking(false)
  }

  useEffect(() => {

    //voice handler events
    Voice.onSpeechStart = speechStartHandler;
    Voice.onSpeechEnd = speechEndHandler;
    Voice.onSpeechResults = speechResultsHandler;
    Voice.onSpeechError = speechErrorHandler;

    //tts handlers
    Tts.addEventListener('tts-start', (event) => console.log("start", event));
    Tts.addEventListener('tts-progress', (event) => console.log("progress", event));
    Tts.addEventListener('tts-finish', (event) => {
      console.log("finish", event);
      setSpeaking(false);
    });
    Tts.addEventListener('tts-cancel', (event) => console.log("cancel", event));


    return () => {
      Voice.destroy().then(Voice.removeAllListeners)
    }
  }, [])


  console.log('result ', result)

  return (
    <View className='flex-1 bg-white'>
      <SafeAreaView className='flex-1 flex mx-5'>
        { }
        <View className='flex-row justify-center'>
          <Image source={require("../../assets/images/bot.png")} style={{ height: hp(15), width: hp(15) }} />
        </View>
        { }
        {
          messages.length > 0 ? (
            <View className='space-y-2 flex'>
              <Text style={{ fontSize: wp(5) }} className='text-gray-700 font-semibold ml-1'>
                Asistan
              </Text>
              <View
                style={{ height: hp(58) }}
                className='bg-neutral-200 rounded-3xl p-4'
              >

                <ScrollView
                  ref={ScrollViewRef}
                  bounces={false}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: hp(2) }}
                >
                  {
                    messages.map((message, index) => {
                      if (message.role == "assistant") {
                        if (message.content.includes("https")) {
                          //ai image
                          return (
                            <View key={index} className='flex-row justify-start'>
                              <View className='p-2 flex rounded-2xl bg-emerald-100 rounded-tl-none'>
                                <Image
                                  source={{ uri: message.content }}
                                  className='rounded-2xl'
                                  resizeMode='contain'
                                  style={{ height: wp(60), width: wp(60) }}
                                />
                              </View>
                            </View>
                          )

                        } else {
                          //text response
                          return (
                            <View
                              key={index}
                              style={{ width: wp(70) }}
                              className='bg-emerald-100 rounded-xl p-2 rounded-tl-none'
                            >
                              <Text>
                                {message.content}
                              </Text>

                            </View>
                          )
                        }
                      } else {
                        //user input
                        return (
                          <View key={index} className='flex-row justify-end'>
                            <View
                              style={{ width: wp(70) }}
                              className='bg-white rounded-xl p-2 rounded-tr-none'
                            >
                              <Text>
                                {message.content}
                              </Text>

                            </View>
                          </View>
                        )
                      }
                    })
                  }

                </ScrollView>

              </View>
            </View>
          ) : (
            <Features />
          )
        }
        {/* recording */}
        <View className='flex justify-center items-center'>
          {
            loading ? (
              <Image
                source={require('../../assets/images/loading.png')}
                style={{ width: hp(10), height: hp(10) }}
              />
            ) :
              recording ? (
                <TouchableOpacity onPress={stopRecording}>
                  <Image
                    className='rounded-full'
                    source={require("../../assets/images/voiceloadingicon.png")}
                    style={{ width: hp(10), height: hp(10) }}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={startRecording}>
                  <Image
                    className='rounded-full'
                    source={require("../../assets/images/recordingicon.png")}
                    style={{ width: hp(10), height: hp(10) }}
                  />
                </TouchableOpacity>
              )
          }

          {
            messages.length > 0 && (
              <TouchableOpacity
                onPress={clear}
                className='bg-neutral-400 rounded-3xl p-2 absolute right-10'>
                <Text className='text-white font-semibold'>Temizle</Text>
              </TouchableOpacity>
            )
          }
          {
            speaking && (
              <TouchableOpacity
                onPress={stopRecording}
                className='bg-red-400 rounded-3xl p-2 absolute left-10'>
                <Text className='text-white font-semibold'>Durdur</Text>
              </TouchableOpacity>
            )
          }

        </View>
      </SafeAreaView>
    </View>
  )
}

export default HomeScreen

const styles = StyleSheet.create({})