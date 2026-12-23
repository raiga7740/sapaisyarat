<?php

namespace Tests\Feature;

use Tests\TestCase;

class LabPageTest extends TestCase
{
    public function test_lab_route_renders_camera_workspace_and_required_dom_hooks(): void
    {
        $response = $this->withoutVite()->get(route('lab'));

        $response->assertOk()
            ->assertViewIs('lab')
            ->assertSee('id="webcam"', false)
            ->assertSee('id="overlay"', false)
            ->assertSee('id="toggleCameraBtn"', false)
            ->assertSee('id="showNumbersCheckbox"', false)
            ->assertSee('id="speakResultBtn"', false)
            ->assertSee('id="gestureName"', false)
            ->assertSee('role="status"', false)
            ->assertSee('aria-live="polite"', false)
            ->assertSee('id="pill-jempol"', false)
            ->assertSee('id="pill-telunjuk"', false)
            ->assertSee('id="pill-tengah"', false)
            ->assertSee('id="pill-manis"', false)
            ->assertSee('id="pill-kelingking"', false);
    }

    public function test_lab_page_starts_with_camera_and_speech_controls_disabled(): void
    {
        $response = $this->withoutVite()->get(route('lab'));

        $response->assertOk()
            ->assertSee('<button id="toggleCameraBtn" class="btn btn-primary" type="button" disabled>', false)
            ->assertSee('<button id="speakResultBtn" class="btn-icon-speak" type="button" disabled', false);
    }

    public function test_lab_page_lists_all_static_finger_combination_gestures(): void
    {
        $response = $this->withoutVite()->get(route('lab'));

        $response->assertOk();

        foreach (['Halo', 'Bagus', 'Kepalan', 'Tunjuk', 'Damai', 'Tiga', 'Empat', 'Panggil', 'Sayang'] as $gestureName) {
            $response->assertSee($gestureName);
        }
    }

    public function test_lab_page_renders_mode_switcher_and_bisindo_alphabet_guide(): void
    {
        $response = $this->withoutVite()->get(route('lab'));

        $response->assertOk()
            ->assertSee('id="modeBasicBtn"', false)
            ->assertSee('id="modeBisindoBtn"', false)
            ->assertSee('id="quizPanel"', false)
            ->assertSee('id="quizMotionGuide"', false)
            ->assertSee('preload="none"', false)
            ->assertSee('id="quizTarget"', false)
            ->assertSee('id="startQuizBtn"', false)
            ->assertSee('id="nextQuizBtn"', false)
            ->assertSee('id="guideBasic"', false)
            ->assertSee('id="guideBisindo"', false)
            ->assertSee('Alfabet BISINDO (Poster GERKATIN Solo)');
    }

    public function test_lab_page_exposes_confidence_badge_hidden_by_default(): void
    {
        $response = $this->withoutVite()->get(route('lab'));

        $response->assertOk()
            ->assertSee('id="keyakinanBadge"', false)
            ->assertSee('class="keyakinan-badge hidden"', false);
    }

    public function test_home_named_route_renders_welcome_view_with_lab_link(): void
    {
        $response = $this->withoutVite()->get(route('home'));

        $response->assertOk()
            ->assertViewIs('welcome')
            ->assertSee(route('lab'), false);
    }
}
