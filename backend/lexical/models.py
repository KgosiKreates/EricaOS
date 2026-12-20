from django.db import models
from django.utils import timezone
from rest_framework import serializers
from .models import *
from django.contrib.auth import get_user_model


User = get_user_model()

# Create your models here.
class Word(models.Model):

    parts_of_speech = [
        ("noun", "Noun"),
        ("pronoun", "Pronoun"),
        ("verb", "Verb"),
        ("adjective", "Adjective"),
        ("adverb", "Adverb"),
        ("preposition", "Preposition"),
        ("conjunction", "Conjunction"),
        ("determiner", "Determiner"),
        ("interjection", "Interjection")
    ]


    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="saved_words"
    )
    word = models.CharField(max_length=255)
    definition = models.CharField(max_length=255)
    part_of_speech = models.CharField(choices=parts_of_speech, max_length=20)
    phonetic = models.CharField(blank=True, null=True, max_length=255)
    synonyms = models.JSONField(default=list, blank=True, null=True)
    antonyms = models.JSONField(default=list, blank=True, null=True)
    examples = models.JSONField(default=list, blank=True, null=True)
    variant_of = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="variants"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.word
    
    class Meta:
        verbose_name = "Word"
        verbose_name_plural = "Words"