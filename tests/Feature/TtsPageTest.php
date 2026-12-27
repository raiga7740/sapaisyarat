<?php

namespace Tests\Feature;

use Tests\TestCase;

class TtsPageTest extends TestCase
{
    public function test_tts_route_renders_camera_and_crossword_board_hooks(): void
    {
        $response = $this->withoutVite()->get(route('lab.tts'));

        $response->assertOk()
            ->assertViewIs('tts')
            ->assertSee('id="webcam"', false)
            ->assertSee('id="overlay"', false)
            ->assertSee('id="toggleCameraBtn"', false)
            ->assertSee('id="showNumbersCheckbox"', false)
            ->assertSee('id="ttsDetectedLetter"', false)
            ->assertSee('id="ttsProgressFill"', false)
            ->assertSee('id="ttsGuideGrid"', false)
            ->assertSee('data-bisindo-image-base=', false)
            ->assertSee('id="ttsLevelTabs"', false)
            ->assertSee('id="ttsProgressWords"', false)
            ->assertSee('id="ttsTimer"', false)
            ->assertSee('id="ttsSoundToggleBtn"', false)
            ->assertSee('id="ttsHintBtn"', false)
            ->assertSee('id="ttsCompleteStars"', false)
            ->assertSee('id="ttsNextLevelBtn"', false)
            ->assertSee('id="ttsGrid"', false)
            ->assertSee('id="ttsEraseBtn"', false)
            ->assertSee('id="ttsResetBtn"', false)
            ->assertSee('id="ttsCluesAcross"', false)
            ->assertSee('id="ttsCluesDown"', false);
    }

    public function test_lab_page_links_to_tts_route(): void
    {
        $response = $this->withoutVite()->get(route('lab'));

        $response->assertOk()
            ->assertSee(route('lab.tts'), false);
    }

    public function test_home_page_links_to_tts_route(): void
    {
        $response = $this->withoutVite()->get(route('home'));

        $response->assertOk()
            ->assertSee(route('lab.tts'), false);
    }
}
