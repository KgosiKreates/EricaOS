from rest_framework import serializers
from .models import Word


class WordSerializer(serializers.Serializer):
    word = serializers.CharField()
    definition = serializers.CharField(allow_blank=True, default="")
    part_of_speech = serializers.CharField(allow_blank=True, default="")
    phonetic = serializers.CharField(allow_blank=True, allow_null=True, default="")
    synonyms = serializers.ListField(child=serializers.CharField(), allow_null=True, default=list)
    antonyms = serializers.ListField(child=serializers.CharField(), allow_null=True, default=list)
    example = serializers.CharField(allow_blank=True, allow_null=True, default="")
    is_saved = serializers.BooleanField(read_only=True)

    def create(self, validated_data):
        return Word.objects.create(**validated_data)