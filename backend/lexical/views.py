import os
import requests
from .models import Word
from random import randint
from dotenv import load_dotenv
from rest_framework import status
from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework import generics
from rest_framework.response import Response
from .serializers import WordSerializer, MWSerializer
from rest_framework.exceptions import NotFound  
from rest_framework.permissions import AllowAny, IsAuthenticated

load_dotenv()

# Create your views here.
class LookupWordView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, word):

        api_url = f'https://www.dictionaryapi.com/api/v3/references/collegiate/json/{word}?key={os.getenv("MW_DICTIONARY_KEY")}'
        try:
            res = requests.get(api_url, timeout=10)


        except requests.RequestException:
            return Response(
                {"detail": "Dictionary Service Unavailable"},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        if res.status_code == 404:
            return Response({"detail": "Word not found"}, status=status.HTTP_404_NOT_FOUND)
        if not res.ok:
            print("DICTIONARY API STATUS:", res.status_code)
            print("DICTIONARY API RESPONSE:", res.text)

            return Response(
                {
                    "detail": "Dictionary service error.",
                    "upstream_status": res.status_code,
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )
            # return Response(
            #     {"detail": "Dictionary service error."},
            #     status=status.HTTP_502_BAD_GATEWAY,
            # )

        cleaned = MWSerializer(res.json())
        entries = cleaned["entries"]

        # print(entries)
        if not entries:
            return Response({"detail": "Word not found"}, status=status.HTTP_404_NOT_FOUND)

        # print(entry)
        # # data = [
        # #     {
        # #         "word": entry["word"],
        # #         "part_of_speech": entry["meanings"][0]["partOfSpeech"],
        # #         "definition": definition["definition"],
        # #         "synonyms": definition.get("synonyms"),
        # #         "antonyms": definition.get("antonyms"),
        # #         "phonetic": entry.get("phonetic"),
        # #         "phonetic": next(
        # #             (p.get("text") for p in entry.get("phonetics", []) if p.get("text")),
        # #             None
        # #         ),
        # #         "example": definition.get("example")
        # #     }
        # #     for definition in entry["meanings"][0]["definitions"]
        # # ]

        # # for dataObject in data:
        # #     dataObject["is_saved"] = Word.objects.filter(
        # #         user=request.user,
        # #         word=dataObject["word"],
        # #         definition=dataObject["definition"]
        # #     ).exists()
        
        # return Response(WordSerializer(data, many=True).data)

        return Response(entries, status=res.status_code)

class WordSave(generics.ListCreateAPIView):


    queryset = Word.objects.all()
    serializer_class = WordSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        word = serializer.validated_data.get("word")
        definition = serializer.validated_data.get("definition")
        pos = serializer.validated_data.get("part_of_speech")
        phonetic = serializer.validated_data.get("phonetic")

        existing_word = Word.objects.filter(word=word, user=request.user).first()

        if existing_word:
            if existing_word.definition == definition and existing_word.phonetic == phonetic and existing_word.part_of_speech == pos:
                return Response(
                    {"detail": "Word already saved"},
                    status=status.HTTP_409_CONFLICT
                )

            serializer.save(variant_of=existing_word, user=request.user)

            return Response(
                {"detail": "Word saved as variant"},
                status=status.HTTP_201_CREATED
            )

        serializer.save(user=request.user)

        return Response(
            {"detail": "Word saved."},
            status=status.HTTP_201_CREATED
        )

class WordDelete(generics.GenericAPIView):

    serializer_class = WordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Word.objects.filter(user=self.request.user)

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        word = self.get_queryset().filter(
            word=serializer.validated_data['word']
        ).first()

        if not word:
            return Response(
                {"detail": "Saved word not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        word.delete()

        return Response(
            {"detail": "Word successfully unsaved."},
            status=status.HTTP_200_OK
        )


class SavedLexicon(generics.ListAPIView):

    serializer_class = WordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Word.objects.filter(
            user=self.request.user
        )


class WordoftheDay(generics.RetrieveAPIView):

    serializer_class = WordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Word.objects.filter(user=self.request.user)

    def get_object(self):
        word = self.get_queryset().order_by('?').first()

        if not word:
            raise NotFound("Your lexicon is empty.")

        return word